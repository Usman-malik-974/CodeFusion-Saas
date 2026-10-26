import { FaLinkedin, FaInstagram, FaCode } from "react-icons/fa";
import { Sparkles, Terminal, Award } from "lucide-react";

const AboutTeam = () => {
  const founder = {
    name: "Mohd Usman",
    role: "Founder & Lead Developer",
    img: "/Usman.jpeg",
    bio: "Passionate about crafting seamless web experiences, blending intuitive UI/UX with high-performance backend systems. Designed and developed CodeFusion as an end-to-end cloud coding, contest management, and student evaluation SaaS to bridge the gap between classroom learning and competitive engineering.",
    linkedin: "https://www.linkedin.com/in/mohdusman974",
    instagram: "https://www.instagram.com/usman_malik_974/",
    leetcode: "https://leetcode.com/u/Usman_malik_974/",
  };

  return (
    <section className="py-10 md:py-14 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-bg-primary via-bg-secondary/40 to-bg-primary transition-colors duration-200">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-semibold uppercase tracking-wider mb-2.5">
            <Sparkles size={14} />
            <span>Behind The Platform</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-text-primary tracking-tight">
            Meet the <span className="text-brand-primary">Founder</span>
          </h2>
          <p className="mt-2 text-text-secondary text-xs sm:text-sm max-w-lg mx-auto">
            The visionary engineer driving the design, architecture, and continuous innovation of CodeFusion.
          </p>
        </div>

        <div className="bg-bg-card border border-border-primary rounded-2xl sm:rounded-3xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
          <div className="p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row items-center gap-6 md:gap-10">
            {/* Founder Photo */}
            <div className="relative shrink-0">
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-4 border-brand-primary/30 shadow-md relative group">
                <img
                  src={founder.img}
                  alt={founder.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-brand-primary text-white shadow-md">
                <Terminal size={16} />
              </div>
            </div>

            {/* Founder Info */}
            <div className="flex-1 text-center md:text-left flex flex-col items-center md:items-start">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-bg-tertiary text-text-secondary text-xs font-medium mb-2 border border-border-primary">
                <Award size={13} className="text-brand-primary" />
                <span>Founder & Platform Architect</span>
              </div>
              
              <h3 className="text-2xl font-bold text-text-primary mb-0.5">
                {founder.name}
              </h3>
              
              <p className="text-brand-primary font-semibold text-xs sm:text-sm mb-3">
                {founder.role}
              </p>
              
              <p className="text-text-secondary text-xs sm:text-sm leading-relaxed mb-5">
                {founder.bio}
              </p>

              {/* Social Connections */}
              <div className="flex items-center gap-3">
                <a
                  href={founder.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LinkedIn Profile"
                  className="p-2.5 rounded-xl bg-bg-tertiary hover:bg-blue-600 hover:text-white text-blue-500 border border-border-primary text-base transition-all duration-200 hover:scale-110 shadow-xs cursor-pointer"
                >
                  <FaLinkedin />
                </a>
                <a
                  href={founder.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Instagram Profile"
                  className="p-2.5 rounded-xl bg-bg-tertiary hover:bg-pink-600 hover:text-white text-pink-500 border border-border-primary text-base transition-all duration-200 hover:scale-110 shadow-xs cursor-pointer"
                >
                  <FaInstagram />
                </a>
                <a
                  href={founder.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="LeetCode Profile"
                  className="p-2.5 rounded-xl bg-bg-tertiary hover:bg-amber-600 hover:text-white text-amber-500 border border-border-primary text-base transition-all duration-200 hover:scale-110 shadow-xs cursor-pointer"
                >
                  <FaCode />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutTeam;
