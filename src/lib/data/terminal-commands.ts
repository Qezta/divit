export interface CommandResponse {
  output: string;
  isError?: boolean;
  action?: { type: 'book'; link: string };
}

export interface CommandDefinition {
  description: string;
  execute: (args: string[]) => CommandResponse;
}

const projects = [
  {
    name: 'HybridTransformer-MFIF',
    category: 'ml',
    stars: '*',
    desc: 'Multi-focus image fusion transformer'
  },
  {
    name: 'infra-nixCfg',
    category: 'infrastructure',
    stars: '*** 14',
    desc: 'Multi-platform NixOS configuration'
  },
  {
    name: 'hs-faust',
    category: 'functional',
    stars: '* 5',
    desc: 'Haskell DSL for audio processing'
  },
  {
    name: 'CARLA-Autonomous-Driving',
    category: 'ml',
    stars: '*** 18',
    desc: 'Autonomous vehicle simulation'
  },
  { name: 'DocAssist-LLM', category: 'ml', stars: '* 8', desc: 'RAG-enhanced LLM from scratch' },
  {
    name: 'kanata-service',
    category: 'infrastructure',
    stars: '* 11',
    desc: 'macOS launchctl service manager'
  }
];

const skills = {
  'Functional Programming': ['Haskell', 'Nix', 'FFI', 'DSL Design', 'Type Systems'],
  Infrastructure: ['NixOS', 'Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform'],
  'AI/ML': ['PyTorch', 'Transformers', 'Computer Vision', 'RAG', 'HuggingFace'],
  'Data Engineering': ['Spark', 'AWS Glue', 'Hadoop', 'Kafka', 'PowerBI'],
  DevOps: ['GitHub Actions', 'Jenkins', 'Hydra', 'Nix Binary Caching'],
  Languages: ['Python', 'TypeScript', 'Haskell', 'Go', 'Swift', 'Bash']
};

export const commands: Record<string, CommandDefinition> = {
  help: {
    description: 'Show available commands',
    execute: () => ({
      output: `Available commands:

  help              Show this help message
  about             Display information about Divit
  projects          List all projects
  projects --ml     Filter projects by category (ml|infrastructure|functional)
  skills            Show technical expertise
  skills --expert   Show only expert-level skills
  contact           Display contact information
  book              Book a call (15 or 30 min)
  book 15|30        Book a specific meeting length
  experience        Show work experience
  resume            View CV
  clear             Clear terminal
  nix-build         Build profile (Easter egg)
  sudo rm -rf /     Don't even try this
  cowsay <text>     Make the cow say something

Type any command to get started!`
    })
  },

  about: {
    description: 'Display information about Divit',
    execute: () => ({
      output: `Divit Mittal - Infrastructure Engineer & ML Researcher

B.Tech Data Science @ Manipal University Jaipur

Specializing in:
• Functional Programming (Haskell, Nix)
• Infrastructure as Code (NixOS, 100+ modules)
• Computer Vision Transformers
• Cloud Data Engineering (AWS, Spark)

Focus areas: declarative infrastructure, type-safe systems,
and production ML deployment.`
    })
  },

  projects: {
    description: 'List projects',
    execute: (args) => {
      const filter = args[0]?.replace('--', '');
      const filtered = filter ? projects.filter((p) => p.category === filter) : projects;

      if (filtered.length === 0) {
        return {
          output: `No projects found for category: ${filter}
Valid categories: ml, infrastructure, functional`,
          isError: true
        };
      }

      const output = filtered
        .map((p) => `${p.stars.padEnd(12)} ${p.name.padEnd(30)} ${p.desc}`)
        .join('\n');

      return {
        output: `Projects ${filter ? `(${filter})` : ''}:\n\n${output}\n\nTip: Try 'projects --ml' or 'projects --infrastructure'`
      };
    }
  },

  skills: {
    description: 'Show technical expertise',
    execute: (args) => {
      const showExpertOnly = args.includes('--expert');

      if (showExpertOnly) {
        return {
          output: `Expert-Level Skills:

Functional Programming & Type Systems
  • Haskell (FFI, Cabal, type-safe DSL design)
  • Nix (Advanced derivations, flakes, overlays)
  • Type Systems, Pure Functions, Immutability

Infrastructure & System Administration
  • NixOS (100+ modules, 4+ platforms)
  • Linux/macOS SysAdmin (systemd, launchd)
  • Infrastructure as Code (Declarative configs)
  • CI/CD Automation (Hydra, GitHub Actions)

Level: ███████████░░░ Expert`
        };
      }

      const output = Object.entries(skills)
        .map(([category, items]) => `${category}:\n  • ${items.join('\n  • ')}`)
        .join('\n\n');

      return {
        output: `Technical Skills:\n\n${output}\n\nTip: Try 'skills --expert' for expert-level skills only`
      };
    }
  },

  contact: {
    description: 'Display contact information',
    execute: () => ({
      output: `Contact Information:

Email:        divit@qezta.com
GitHub:       github.com/DivitMittal
LinkedIn:     linkedin.com/in/divit-mittal
HuggingFace:  huggingface.co/divitmittal
Kaggle:       kaggle.com/divitmittal
Twitter:      x.com/Divit_Mittal

Feel free to reach out!`
    })
  },

  book: {
    description: 'Book a call with Divit',
    execute: (args) => {
      const length = args[0]?.replace(/min$/, '');
      if (length && length !== '15' && length !== '30') {
        return {
          output: `Unknown meeting length: ${args[0]}
Usage: book [15|30]`,
          isError: true
        };
      }
      const slug = length ? `divitm/${length}min` : 'divitm';
      // The Terminal component opens the Cal.com popup for this link.
      return {
        output: `Opening booking calendar${length ? ` (${length} min)` : ''}...

If nothing opens, visit https://cal.com/${slug}`,
        action: { type: 'book', link: slug }
      };
    }
  },

  experience: {
    description: 'Show work experience',
    execute: () => ({
      output: `Work Experience:

Computer Vision Researcher @ Manipal University (May-Aug 2025)
   • Hybrid Transformer MFIF research
   • Model on HuggingFace with live demo
   • Benchmark evaluation on LLVIP, TNO, MSRS datasets

DevOps & SysAdmin @ UbiOps, Yes!Delft (Dec 2021 - Feb 2022)
   • Containerized ML workloads (Docker/Kubernetes)
   • CI/CD pipelines, AWS/GCP infrastructure`
    })
  },

  resume: {
    description: 'View CV',
    execute: () => {
      // This will be handled by the component to open Europass link
      return {
        output: `Opening Europass CV...

Your CV is opening in a new tab!`
      };
    }
  },

  clear: {
    description: 'Clear terminal',
    execute: () => ({ output: '__CLEAR__' })
  },

  'nix-build': {
    description: 'Build profile',
    execute: () => ({
      output: `these 42 derivations will be built:
  /nix/store/...-divit-profile-0.1.0.drv
  /nix/store/...-expertise-nix-infrastructure.drv
  /nix/store/...-expertise-functional-programming.drv

building '/nix/store/...-divit-profile-0.1.0.drv'...
unpacking sources
patching sources
configuring
building
  [1/42] Compiling Haskell skills... OK
  [2/42] Building Nix expertise... OK
  [3/42] Training ML models... OK
  [4/42] Optimizing infrastructure... OK
  ...
  [42/42] Final assembly... OK

build time: 0.5s
output: /nix/store/...-divit-profile-0.1.0

Success! Profile built successfully.`
    })
  },

  'sudo rm -rf /': {
    description: 'DO NOT RUN THIS',
    execute: () => ({
      output: `Nice try!

But this is a web terminal, not a real shell.
Your system is safe... for now.

Fun fact: On NixOS, even if you did run this, the system could
be rebuilt from configuration. That's the power of declarative
infrastructure!`
    })
  },

  cowsay: {
    description: 'Make the cow say something',
    execute: (args) => {
      const text = args.join(' ') || 'Hello from Divit!';
      const line = '_'.repeat(text.length + 2);

      return {
        output: ` ${line}
< ${text} >
 ${line}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||`
      };
    }
  }
};

export function executeCommand(input: string): CommandResponse {
  const trimmed = input.trim();
  const [cmd, ...args] = trimmed.split(/\s+/);

  if (!cmd) {
    return { output: '' };
  }

  // Multi-word commands ('sudo rm -rf /') are keyed by the whole line.
  const exact = commands[trimmed.replace(/\s+/g, ' ')];
  if (exact) {
    return exact.execute([]);
  }

  const command = commands[cmd];

  if (!command) {
    return {
      output: `Command not found: ${cmd}
Type 'help' for available commands.`,
      isError: true
    };
  }

  return command.execute(args);
}
