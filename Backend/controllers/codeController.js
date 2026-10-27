const { v4: uuidv4 } = require('uuid');
const fs = require('fs-extra');
const { execSync, spawnSync, spawn, exec } = require('child_process');
const path = require('path');
const util = require("util")
const { Question, Submission } = require('../models/index');
const getContestLeaderboard = require('../utils/getContestLeaderBoard');

const cppContainers = ['cpp-runner-1'];
// const cppContainers = ['cpp-runner-1', 'cpp-runner-2', 'cpp-runner-3',
//   'cpp-runner-4', 'cpp-runner-5', 'cpp-runner-6',
//   'cpp-runner-7', 'cpp-runner-8', 'cpp-runner-9',
//   'cpp-runner-10'
// ];
let currentCpp = 0;

function getCppContainer() {
  const name = cppContainers[currentCpp];
  currentCpp = (currentCpp + 1) % cppContainers.length;
  return name;
}

function runCommand(containerName, runCmd, input, timeout = 20000, maxOutputLength = 1000000) {
  return new Promise((resolve, reject) => {
    try {
      // const safeCmd = `timeout ${timeout / 1000}s sh -c '${runCmd}'`
      const child = spawn('docker', ['exec', '-i', containerName, 'sh', '-c', runCmd], {
        stdio: ['pipe', 'pipe', 'pipe'],
        encoding: 'utf-8'
      });
      let stdoutLength = 0;
      let stdout = '';
      let stderr = '';
      let timedOut = false;
      let memoryExceeded = false;

      // const timer = setTimeout(() => {
      //   timedOut = true;
      //   child.kill('SIGKILL');
      // }, timeout);

      child.stdout.on('data', data => {
        stdoutLength += data.length;
        if (stdoutLength > maxOutputLength) {
          memoryExceeded = true;
          // child.kill('SIGKILL');
        } else {
          stdout += data.toString();
        }
      });

      child.stderr.on('data', data => {
        stderr += data.toString();
      });

      child.on('close', code => {
        // clearTimeout(timer);

        // if (timedOut) {
        //   return resolve({ output: stdout.trim(), error: '⏱️ Time Limit Exceeded' });
        // }
        // if (memoryExceeded) {
        //   return resolve({ output: stdout.trim(), error: '💾 Memory/Output Limit Exceeded' });
        // }
        if (code == 137) {
          if (memoryExceeded) {
            return resolve({ output: stdout.trim(), error: '💾 Memory/Output Limit Exceeded' });
          }
          return resolve({ output: stdout.trim(), error: '⏱️ Time Limit Exceeded' });
        }
        // if (code === 124) {
        //   return resolve({ output: stdout.trim(), error: '⏱️ Time Limit Exceeded' });
        // }
        if (code !== 0) {
          return resolve({ output: stdout.trim(), error: `❌ Runtime Error:\n${stderr.trim()}` });
        }
        resolve({ output: stdout.trim() });
      });

      child.stdin.write(input);
      child.stdin.end();
    }
    catch (err) {
      reject(err);
    }
  });
}


exports.runCode = async (req, res) => {
  const { code, language, input = '' } = req.body;

  if (!code || !language) {
    return res.status(400).json({ error: 'Missing code or language' });
  }

  const jobId = uuidv4();
  const tempDir = path.join(__dirname, '..', 'temp', jobId);
  await fs.ensureDir(tempDir);

  let fileName = '';
  let containerName = '';
  let compileCmd = '';
  let runCmd = '';
  let timeout = 10000;

  switch (language) {
    case 'python':
      fileName = 'main.py';
      containerName = 'python-runner';
      runCmd = `python /app/${jobId}/${fileName}`;
      break;
    case 'cpp':
      fileName = 'main.cpp';
      // containerName = 'cpp-runner';
      containerName = getCppContainer();
      compileCmd = `g++ /app/${jobId}/${fileName} -o /app/${jobId}/main`;
      runCmd = `/app/${jobId}/main`;
      break;
    case 'c':
      fileName = 'main.c';
      // containerName = 'cpp-runner';
      containerName = getCppContainer();
      compileCmd = `gcc /app/${jobId}/${fileName} -o /app/${jobId}/main`;
      runCmd = `/app/${jobId}/main`;
      break;
    case 'java':
      fileName = 'Main.java';
      containerName = 'java-runner';
      compileCmd = `javac /app/${jobId}/${fileName}`;
      runCmd = `java -cp /app/${jobId} Main`;
      timeout = 10000;
      break;
    case 'javascript':
      fileName = 'main.js';
      containerName = 'node-runner';
      runCmd = `node /app/${jobId}/${fileName}`;
      break;
    default:
      return res.status(400).json({ error: 'Unsupported language' });
  }

  const codePath = path.join(tempDir, fileName);
  await fs.writeFile(codePath, code);
  await new Promise(r => setTimeout(r, 100));

  try {
    if (compileCmd) {
      try {
        execSync(`docker exec ${containerName} sh -c "${compileCmd}"`, {
          timeout
        });
      } catch (compileErr) {
        const rawError = compileErr.stderr?.toString().trim() || compileErr.message || 'Compilation failed';
        const cleanError = rawError
          .split('\n')
          .map(line => line.replace(/\/app\/[^\/]+\/main\.(cpp|c|java|py|js)/g, 'main.$1'))
          .join('\n');
        await fs.remove(tempDir);
        return res.status(200).json({ output: '', error: `🛠️ Compilation Error:\n${cleanError}` });
      }
    }

    // const result = spawnSync('docker', [
    //     'exec', '-i', containerName,
    //     'sh', '-c', runCmd
    // ], {
    //     input,
    //     encoding: 'utf-8',
    //     timeout,
    //     maxBuffer: 1024 * 1024
    // });
    const result = await runCommand(containerName, runCmd, input, timeout);
    await fs.remove(tempDir);
    return res.status(200).json(result);

    // const output = (result.stdout || '').trim();
    // const stderr = (result.stderr || '').trim();

    // if (result.error?.code === 'ETIMEDOUT') {
    //     return res.status(200).json({ output, error: '⏱️ Time Limit Exceeded' });
    // } else if (result.status !== 0) {
    //     return res.status(200).json({ output, error: `❌ Runtime Error:\n${stderr || 'Unknown error'}` });
    // }

    // return res.status(200).json({ output });

  } catch (err) {
    await fs.remove(tempDir);
    return res.status(500).json({ error: '⚠️ Internal server error. Please try again later.' });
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
  const tempDir = path.join(__dirname, '..', 'temp', jobId);
  await fs.ensureDir(tempDir);

  let fileName = '';
  let containerName = '';
  let compileCmd = '';
  let runCmd = '';
  let timeout = 10000;

  const tempFolders = {
    "cpp-runner-1": "D:/Projects/CodeFusion/Backend/temp1",
    "cpp-runner-2": "D:/Projects/CodeFusion/Backend/temp2",
    "cpp-runner-3": "D:/Projects/CodeFusion/Backend/temp3",
  };

  switch (language) {
    case 'python':
      fileName = 'main.py';
      containerName = 'python-runner';
      runCmd = `python /app/${jobId}/${fileName}`;
      break;
    case 'cpp':
      fileName = 'main.cpp';
      // containerName = 'cpp-runner';
      containerName = getCppContainer();
      compileCmd = `g++ /app/${jobId}/${fileName} -o /app/${jobId}/main`;
      runCmd = `/app/${jobId}/main`;
      break;

    // case 'cpp': {
    //   fileName = 'main.cpp';
    //   containerName = getCppContainer(); // choose one
    //   const localPath = path.join(tempFolders[containerName], jobId);
    //   fs.mkdirSync(localPath, { recursive: true });

    //   compileCmd = `g++ /app/${jobId}/${fileName} -o /app/${jobId}/main`;
    //   runCmd = `/app/${jobId}/main`;
    //   break;
    // }
    case 'c':
      fileName = 'main.c';
      // containerName = 'cpp-runner';
      containerName = getCppContainer();
      compileCmd = `gcc /app/${jobId}/${fileName} -o /app/${jobId}/main`;
      runCmd = `/app/${jobId}/main`;
      break;
    case 'java':
      fileName = 'Main.java';
      containerName = 'java-runner';
      compileCmd = `javac /app/${jobId}/${fileName}`;
      runCmd = `java -cp /app/${jobId} Main`;
      // timeout = 10000;
      break;
    case 'javascript':
      fileName = 'main.js';
      containerName = 'node-runner';
      runCmd = `node /app/${jobId}/${fileName}`;
      break;
    default:
      await fs.remove(tempDir);
      return res.status(400).json({ error: 'Unsupported language' });
  }

  const codePath = path.join(tempDir, fileName);
  await fs.writeFile(codePath, code);
  await new Promise(r => setTimeout(r, 100));
  if (compileCmd) {
    if (socketId && io) {
      io.to(socketId).emit("testcase-status", {
        status: "Compiling...",
        completed: 0,
        total: testCases.length,
      });
      await new Promise((r) => setImmediate(r));
    }
    try {
      execSync(`docker exec ${containerName} sh -c "${compileCmd}"`, { timeout });
    } catch (compileErr) {
      const rawError = compileErr.stderr?.toString().trim() || compileErr.message || 'Compilation failed';
      const cleanError = rawError
        .split('\n')
        .map(line => line.replace(/\/app\/[^\/]+\/main\.(cpp|c|java|py|js)/g, 'main.$1'))
        .join('\n');

      await fs.remove(tempDir);
      return res.status(200).json({
        results: [],
        error: `Compilation Error:\n${cleanError}`
      });
    }
  }
  if (socketId && io) {
    io.to(socketId).emit("testcase-status", {
      status: "Running test cases...",
      completed: 0,
      total: testCases.length,
    });
  }
  let completedCount = 0;
  const runTestCase = async (test, index) => {
    try {
      const input = (test.input || '').trim();
      const expected = (test.output || '').trim();
      const isHidden = test.hidden;
      const marks = test.marks || 1;
      const { output: actual, error: execError } = await runCommand(
        containerName,
        runCmd,
        input,
        timeout,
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
      }
      else {
        obtainedMarks = marks;
      }

      const result = {
        verdict,
        obtainedMarks,
        totalMarks: marks,
        error: verdict !== 'Passed' ? execError : undefined
      };

      if (!isHidden) {
        result.input = input;
        result.expected = expected;
        result.actual = actual;
      }
      completedCount += 1;
      if (socketId && io) {
        io.to(socketId).emit("testcase-progress", {
          index,
          completed: completedCount,
          total: testCases.length,
          result,
        });
      }
      return result;
    }
    catch (err) {
      console.log(err);
    }
  };


  try {
    const results = await Promise.all(
      testCases.map((test, index) => runTestCase(test, index))
    );
    await fs.remove(tempDir);
    const obtainedMarks = results.reduce((acc, r) => acc + (r.obtainedMarks || 0), 0);
    const totalMarks = results.reduce((acc, r) => acc + (r.totalMarks || 0), 0);
    const passedCount = results.filter(r => r.verdict === 'Passed').length;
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
      code
    });

    await submission.save();
    if (contestId) {
      const leaderboard = await getContestLeaderboard(contestId);
      io.to(`Contest_${contestId}`).emit('leaderboard-changed', { contestId, leaderboard });
    }
    return res.status(200).json({ results });
  } catch (err) {
    console.log(err);
    await fs.remove(tempDir);
    return res.status(500).json({
      error: 'Internal server error. Please try again later.'
    });
  }
};

exports.getQuestionSubmissions = async (req, res) => {
  try {
    const userID = req.user.id;
    const questionID = req.params.id;
    const submissions = await Submission.find({ userID, questionID }).sort({ submittedAt: -1 });;
    res.status(200).json({
      submissions: submissions.map((s) => {
        const formattedDate = new Intl.DateTimeFormat('en-IN', {
          day: '2-digit',
          month: 'long',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        }).format(s.submittedAt).replace(" at", ",");
        return {
          id: s._id,
          language: s.language,
          passed: s.passed,
          submittedAt: formattedDate,
          total: s.total,
          code: s.code
        }
      })
    })
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
