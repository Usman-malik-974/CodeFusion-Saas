const { v4: uuidv4 } = require('uuid');
const fs = require('fs-extra');
const { spawn } = require('child_process');
const path = require('path');
const { Question, Submission } = require('../models/index');
const getContestLeaderboard = require('../utils/getContestLeaderBoard');

const cppContainers = (process.env.CPP_CONTAINERS || 'cpp-runner-1')
  .split(',')
  .map((c) => c.trim())
  .filter(Boolean);

const DEFAULT_RUN_TIMEOUT_MS = Number(process.env.CODE_RUN_TIMEOUT_MS) || 5000;
const DEFAULT_COMPILE_TIMEOUT_MS = Number(process.env.CODE_COMPILE_TIMEOUT_MS) || 15000;
const MAX_TESTCASE_CONCURRENCY = Math.max(
  1,
  Number(process.env.MAX_TESTCASE_CONCURRENCY) || 2
);

let currentCpp = 0;

function getCppContainer() {
  const name = cppContainers[currentCpp];
  currentCpp = (currentCpp + 1) % cppContainers.length;
  return name;
}

function getLanguageConfig(language, jobId) {
  switch (language) {
    case 'python':
      return {
        fileName: 'main.py',
        containerName: 'python-runner',
        compileArgs: null,
        runArgs: ['python', `/app/${jobId}/main.py`],
      };
    case 'cpp':
      return {
        fileName: 'main.cpp',
        containerName: getCppContainer(),
        compileArgs: ['g++', `/app/${jobId}/main.cpp`, '-o', `/app/${jobId}/main`],
        runArgs: [`/app/${jobId}/main`],
      };
    case 'c':
      return {
        fileName: 'main.c',
        containerName: getCppContainer(),
        compileArgs: ['gcc', `/app/${jobId}/main.c`, '-o', `/app/${jobId}/main`],
        runArgs: [`/app/${jobId}/main`],
      };
    case 'java':
      return {
        fileName: 'Main.java',
        containerName: 'java-runner',
        compileArgs: ['javac', `/app/${jobId}/Main.java`],
        runArgs: ['java', '-cp', `/app/${jobId}`, 'Main'],
      };
    case 'javascript':
      return {
        fileName: 'main.js',
        containerName: 'node-runner',
        compileArgs: null,
        runArgs: ['node', `/app/${jobId}/main.js`],
      };
    default:
      return null;
  }
}

function cleanContainerPaths(rawError) {
  return rawError
    .split('\n')
    .map((line) => line.replace(/\/app\/[^/\s]+\/(main\.(cpp|c|py|js)|Main\.java)/g, '$1'))
    .join('\n');
}

function compileInContainer(containerName, compileArgs, timeoutMs = DEFAULT_COMPILE_TIMEOUT_MS) {
  return new Promise((resolve) => {
    const timeoutSec = Math.max(1, Math.ceil(timeoutMs / 1000));
    const maxStderrLength = 256 * 1024;
    let stderr = '';
    let stderrLength = 0;
    let timedOut = false;

    const child = spawn(
      'docker',
      ['exec', containerName, 'timeout', '-s', 'KILL', String(timeoutSec), ...compileArgs],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );

    const hostTimer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeoutMs + 2000);

    child.stderr.on('data', (data) => {
      if (stderrLength < maxStderrLength) {
        const chunk = data.toString();
        stderr += chunk.slice(0, maxStderrLength - stderrLength);
        stderrLength += chunk.length;
      }
    });

    child.on('error', (err) => {
      clearTimeout(hostTimer);
      resolve({ ok: false, error: err.message || 'Compilation failed to start' });
    });

    child.on('close', (code) => {
      clearTimeout(hostTimer);
      if (timedOut || code === 124 || code === 137) {
        return resolve({ ok: false, error: 'Compilation timed out' });
      }
      if (code !== 0) {
        const cleaned = cleanContainerPaths(stderr.trim() || 'Compilation failed');
        return resolve({ ok: false, error: cleaned });
      }
      return resolve({ ok: true });
    });
  });
}

function runCommand(
  containerName,
  runArgs,
  input = '',
  timeoutMs = DEFAULT_RUN_TIMEOUT_MS,
  maxOutputLength = 1024 * 1024
) {
  return new Promise((resolve, reject) => {
    try {
      const timeoutSec = Math.max(1, Math.ceil(timeoutMs / 1000));
      const child = spawn(
        'docker',
        ['exec', '-i', containerName, 'timeout', '-s', 'KILL', String(timeoutSec), ...runArgs],
        { stdio: ['pipe', 'pipe', 'pipe'] }
      );

      let stdoutLength = 0;
      let stderrLength = 0;
      let stdout = '';
      let stderr = '';
      let timedOut = false;
      let outputExceeded = false;

      const hostTimer = setTimeout(() => {
        timedOut = true;
        child.kill('SIGKILL');
      }, timeoutMs + 2000);

      child.stdout.on('data', (data) => {
        stdoutLength += data.length;
        if (stdoutLength > maxOutputLength) {
          outputExceeded = true;
          child.kill('SIGKILL');
        } else {
          stdout += data.toString();
        }
      });

      child.stderr.on('data', (data) => {
        stderrLength += data.length;
        if (stderrLength > maxOutputLength) {
          outputExceeded = true;
          child.kill('SIGKILL');
        } else {
          stderr += data.toString();
        }
      });

      child.on('error', (err) => {
        clearTimeout(hostTimer);
        reject(err);
      });

      child.on('close', (code) => {
        clearTimeout(hostTimer);

        if (outputExceeded) {
          return resolve({
            output: stdout.trim(),
            error: '💾 Memory/Output Limit Exceeded',
          });
        }
        if (timedOut || code === 124 || code === 137) {
          return resolve({
            output: stdout.trim(),
            error: '⏱️ Time Limit Exceeded',
          });
        }
        if (code !== 0) {
          return resolve({
            output: stdout.trim(),
            error: `❌ Runtime Error:\n${cleanContainerPaths(stderr.trim())}`,
          });
        }
        return resolve({ output: stdout.trim() });
      });

      // Prevent unhandled EPIPE if the child exits before reading stdin
      child.stdin.on('error', () => {});
      if (input) {
        child.stdin.write(String(input));
      }
      child.stdin.end();
    } catch (err) {
      reject(err);
    }
  });
}

async function runWithConcurrency(items, limit, workerFn) {
  const results = new Array(items.length);
  let nextIndex = 0;

  const workers = Array.from(
    { length: Math.min(limit, items.length) },
    async () => {
      while (nextIndex < items.length) {
        const currentIndex = nextIndex++;
        results[currentIndex] = await workerFn(items[currentIndex], currentIndex);
      }
    }
  );

  await Promise.all(workers);
  return results;
}

exports.runCode = async (req, res) => {
  const { code, language, input = '' } = req.body;

  if (!code || !language) {
    return res.status(400).json({ error: 'Missing code or language' });
  }

  const jobId = uuidv4();
  const langConfig = getLanguageConfig(language, jobId);
  if (!langConfig) {
    return res.status(400).json({ error: 'Unsupported language' });
  }

  const { fileName, containerName, compileArgs, runArgs } = langConfig;
  const tempDir = path.join(__dirname, '..', 'temp', jobId);

  try {
    await fs.ensureDir(tempDir);
    await fs.chmod(tempDir, 0o777);
    const codePath = path.join(tempDir, fileName);
    await fs.writeFile(codePath, code);
    await new Promise((r) => setTimeout(r, 100));

    if (compileArgs) {
      const compileRes = await compileInContainer(
        containerName,
        compileArgs,
        DEFAULT_COMPILE_TIMEOUT_MS
      );
      if (!compileRes.ok) {
        return res.status(200).json({
          output: '',
          error: `🛠️ Compilation Error:\n${compileRes.error}`,
        });
      }
    }

    const result = await runCommand(
      containerName,
      runArgs,
      input,
      DEFAULT_RUN_TIMEOUT_MS
    );
    return res.status(200).json(result);
  } catch (err) {
    console.error('runCode error:', err);
    return res
      .status(500)
      .json({ error: '⚠️ Internal server error. Please try again later.' });
  } finally {
    await fs.remove(tempDir).catch(() => {});
  }
};

exports.runTestCases = async (req, res, io) => {
  const { code, language, questionId, contestId, batchId, socketId } = req.body;
  if (!code || !language || !questionId) {
    return res.status(400).json({ error: 'Missing code, language, or questionId' });
  }

  let testCases;
  try {
    const question = await Question.findById(questionId).lean();
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }
    testCases = question.testCases || [];
  } catch (err) {
    return res.status(500).json({ error: 'Failed to fetch test cases' });
  }

  const jobId = uuidv4();
  const langConfig = getLanguageConfig(language, jobId);
  if (!langConfig) {
    return res.status(400).json({ error: 'Unsupported language' });
  }

  const { fileName, containerName, compileArgs, runArgs } = langConfig;
  const tempDir = path.join(__dirname, '..', 'temp', jobId);

  try {
    await fs.ensureDir(tempDir);
    await fs.chmod(tempDir, 0o777);
    const codePath = path.join(tempDir, fileName);
    await fs.writeFile(codePath, code);
    await new Promise((r) => setTimeout(r, 100));

    if (compileArgs) {
      if (socketId && io) {
        io.to(socketId).emit('testcase-status', {
          status: 'Compiling...',
          completed: 0,
          total: testCases.length,
        });
        await new Promise((r) => setImmediate(r));
      }

      const compileRes = await compileInContainer(
        containerName,
        compileArgs,
        DEFAULT_COMPILE_TIMEOUT_MS
      );
      if (!compileRes.ok) {
        return res.status(200).json({
          results: [],
          error: `Compilation Error:\n${compileRes.error}`,
        });
      }
    }

    if (socketId && io) {
      io.to(socketId).emit('testcase-status', {
        status: 'Running test cases...',
        completed: 0,
        total: testCases.length,
      });
    }

    let completedCount = 0;
    const runTestCase = async (test, index) => {
      const input = (test.input || '').trim();
      const expected = (test.output || '').trim();
      const isHidden = test.hidden;
      const marks = test.marks || 1;

      try {
        const { output: actual, error: execError } = await runCommand(
          containerName,
          runArgs,
          input,
          DEFAULT_RUN_TIMEOUT_MS,
          1024 * 100
        );

        let verdict = 'Passed';
        let obtainedMarks = 0;
        if (execError) {
          if (execError.includes('Time')) verdict = 'TLE';
          else if (execError.includes('Memory')) verdict = 'MLE';
          else verdict = 'Runtime Error';
        } else if (actual !== expected) {
          verdict = 'Failed';
        } else {
          obtainedMarks = marks;
        }

        const result = {
          verdict,
          obtainedMarks,
          totalMarks: marks,
          error: verdict !== 'Passed' ? execError : undefined,
        };

        if (!isHidden) {
          result.input = input;
          result.expected = expected;
          result.actual = actual;
        }

        completedCount += 1;
        if (socketId && io) {
          io.to(socketId).emit('testcase-progress', {
            index,
            completed: completedCount,
            total: testCases.length,
            result,
          });
        }
        return result;
      } catch (err) {
        console.error(`Test case ${index} execution error:`, err);
        const fallbackResult = {
          verdict: 'Runtime Error',
          obtainedMarks: 0,
          totalMarks: marks,
          error: 'Execution error occurred',
        };
        if (!isHidden) {
          fallbackResult.input = input;
          fallbackResult.expected = expected;
          fallbackResult.actual = '';
        }
        completedCount += 1;
        if (socketId && io) {
          io.to(socketId).emit('testcase-progress', {
            index,
            completed: completedCount,
            total: testCases.length,
            result: fallbackResult,
          });
        }
        return fallbackResult;
      }
    };

    const results = await runWithConcurrency(
      testCases,
      MAX_TESTCASE_CONCURRENCY,
      runTestCase
    );

    const obtainedMarks = results.reduce((acc, r) => acc + (r?.obtainedMarks || 0), 0);
    const totalMarks = results.reduce((acc, r) => acc + (r?.totalMarks || 0), 0);
    const passedCount = results.filter((r) => r?.verdict === 'Passed').length;
    const totalCount = testCases.length;

    const submission = new Submission({
      ...(contestId && { contestId, obtainedMarks }),
      ...(batchId && { batchId }),
      userID: req.user.id,
      questionID: questionId,
      passed: passedCount,
      total: totalCount,
      totalMarks,
      language,
      code,
    });

    await submission.save();
    if (contestId) {
      const leaderboard = await getContestLeaderboard(contestId);
      io.to(`Contest_${contestId}`).emit('leaderboard-changed', {
        contestId,
        leaderboard,
      });
    }
    return res.status(200).json({ results });
  } catch (err) {
    console.error('runTestCases error:', err);
    return res.status(500).json({
      error: 'Internal server error. Please try again later.',
    });
  } finally {
    await fs.remove(tempDir).catch(() => {});
  }
};

exports.getQuestionSubmissions = async (req, res) => {
  try {
    const userID = req.user.id;
    const questionID = req.params.id;
    const submissions = await Submission.find({ userID, questionID }).sort({
      submittedAt: -1,
    });
    res.status(200).json({
      submissions: submissions.map((s) => {
        const formattedDate = new Intl.DateTimeFormat('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata',
        })
          .format(s.submittedAt)
          .replace(' at', ',');
        return {
          id: s._id,
          language: s.language,
          passed: s.passed,
          submittedAt: formattedDate,
          total: s.total,
          code: s.code,
        };
      }),
    });
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
