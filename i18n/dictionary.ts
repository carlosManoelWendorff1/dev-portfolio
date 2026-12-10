
export const dict = {
  pt: {
    psx: {
      introLabel: "Abertura: quarto à noite com uma TV ligada",
      clickTv: "CLIQUE NA TV",
      skip: "PULAR INTRO [ESC]",
      title: "ENGENHEIRO DE SOFTWARE",
      hint: "↑↓ NAVEGAR    ENTER SELECIONAR",
      back: "◄ ESC VOLTAR",
      demoLabel: "Modo demo: um joguinho de corrida nos telhados jogando sozinho",
      leave: { title: "SAIR DO PORTFÓLIO?", body: "Você será redirecionado para outra página, numa nova aba:", yes: "► CONTINUAR", no: "CANCELAR" },
      contact: {
        kicker: "OPÇÕES",
        title: "CONTATO",
        message: "MENSAGEM",
        online: "ONLINE",
        open: "ABRIR",
        cv: "CURRÍCULO",
        cvDesc: "Currículo completo em PDF.",
        cvFile: "/curriculo-carlos-wendorff.pdf",
        hint: "↑↓ NAVEGAR    ENTER ABRIR",
      },
      about: {
        kicker: "STATUS DO PERSONAGEM",
        title: "SOBRE",
        avatarAlt: "Foto de perfil de Carlos no GitHub",
        class: "CLASSE",
        base: "BASE",
        guild: "GUILDA",
        quest: "MISSÃO ATUAL",
        training: "TREINAMENTO",
        status: "STATUS",
        skills: "HABILIDADES",
      },
      experience: {
        kicker: "SELEÇÃO DE FASE",
        title: "EXPERIÊNCIA",
        phase: "FASE",
        loot: "ITENS COLETADOS",
        hint: "←→ ESCOLHER FASE",
      },
      projects: {
        kicker: "MEMORY CARD · SLOT 1",
        title: "PROJETOS",
        blocks: "BLOCOS",
        stars: "ESTRELAS",
        open: "ABRIR NO GITHUB",
        noDesc: "Sem descrição.",
        hint: "↑↓ ESCOLHER SAVE    ENTER ABRIR NO GITHUB",
      },
      menu: [
        { label: "PROJETOS", screen: "projects", kicker: "SAVES DO MEMORY CARD", desc: "3 projetos salvos: IoT, APIs e frontend. Abra um save para ver stack e links." },
        { label: "EXPERIÊNCIA", screen: "experience", kicker: "SELEÇÃO DE FASE", desc: "3 fases: NAXI Fibra, V2COM e WEG." },
        { label: "SOBRE", screen: "about", kicker: "STATUS DO PERSONAGEM", desc: "Engenheiro full stack, Java + React, mestrando em Computação Aplicada na UDESC." },
        { label: "CONTATO", screen: "contact", kicker: "OPÇÕES", desc: "E-mail, LinkedIn e GitHub. Aberto a novas oportunidades." },
      ],
    },
    hello: "👋 OLÁ, EU SOU",
    role: "Engenheiro de Software",
    roleJob: "Engenheiro Full Stack",
    roleLang: "Java • React • Sistemas Distribuídos",
    explore: "EXPLORAR",

    desc:
      "Desenvolvo aplicações full-stack escaláveis para ambientes corporativos, utilizando Java, React e arquiteturas distribuídas. Atuo na construção de plataformas multisistemas, design systems e soluções focadas em performance, segurança e escalabilidade.",

    projects: "Ver projetos",
    madeWithLove: "Feito com",
    used: "usando Next.js, Tailwind e Shadcn UI",
    technologiesUsed: "Tecnologias e Habilidades",
    resp: "Principais Responsabilidades",

    oportunities: "Buscando novas oportunidades",

    menu: [
      "Início",
      "Especialidades",
      "Projetos",
      "Experiência",
      "Contato",
    ],

    contact: {
      title: "Vamos Conversar?",
      subtitle:
        "Estou sempre aberto a novas oportunidades e conexões",

      email: "E-mail",
      linkedin: "LinkedIn",
      github: "GitHub",

      location: "📍 Jaraguá do Sul, Santa Catarina, Brasil",

      availability: "Disponível para novas oportunidades",

      cta: "Vamos construir algo incrível juntos?",

      copyright:
        "© {year} Carlos Manoel Wendorff. Todos os direitos reservados.",

      form: {
        title: "Envie uma mensagem",

        description:
          "Preencha o formulário abaixo e entrarei em contato o mais rápido possível",

        name: "Nome",
        email: "Email",
        subject: "Assunto",
        message: "Mensagem",

        optional: "(opcional)",
        required: "*",

        sendButton: "Enviar Mensagem",
        sending: "Enviando...",

        directEmailButton: "Usar Email Direto",

        successTitle: "Mensagem enviada com sucesso!",

        successMessage:
          "Entrarei em contato em breve. Obrigado!",

        error:
          "Erro ao enviar mensagem. Tente novamente ou fale comigo pelo LinkedIn.",

        validationError:
          "Por favor, preencha todos os campos obrigatórios.",

        placeholder: {
          name: "Seu nome",
          email: "seu@email.com",
          subject: "Sobre o que gostaria de conversar?",
          message:
            "Olá Carlos, gostaria de conversar sobre...",
        },
      },

      cards: {
        linkedin: {
          title: "LinkedIn",
          description:
            "Conecte-se profissionalmente e veja minha experiência",
        },

        github: {
          title: "GitHub",
          description:
            "Explore meus projetos, contribuições e código-fonte",
        },
      },

      info: {
        location: "Localização",

        locationDetails:
          "Jaraguá do Sul, SC<br />Brasil - Remoto disponível",

        directEmail: "Email Direto",

        directEmailLink:
          "Clique para enviar diretamente",

        availability: "Disponibilidade",

        availabilityDetails:
          "Aberto a novas oportunidades<br />Freelance e projetos de longo prazo",
      },

      footer: {
        email: "Email",
        linkedin: "LinkedIn",
        github: "GitHub",

        madeWith: "Feito com",

        using:
          "usando Next.js, Tailwind e Shadcn UI",
      },
    },

    expertise: {
      title: "Minhas Especialidades",

      subtitle:
        "Tecnologias e habilidades que aplico diariamente",

      items: [
        {
          title: "Frontend",

          desc:
            "React, Next.js, TypeScript, Tailwind CSS, Framer Motion",

          icon: "Layout",

          color: "from-blue-500 to-cyan-400",
        },

        {
          title: "Backend & APIs",

          desc:
            "Java, Spring Boot, Quarkus, REST APIs, GraphQL, Hibernate",

          icon: "Server",

          color: "from-purple-500 to-pink-500",
        },

        {
          title: "Arquitetura & DevOps",

          desc:
            "Microsserviços, Kubernetes, Docker, CI/CD e sistemas distribuídos",

          icon: "Cloud",

          color: "from-orange-500 to-red-500",
        },
      ],
    },

    work: {
      title: "Projetos",

      subtitle:
        "Trabalhos que desenvolvi e participei",

      viewProject: "Ver Projeto",

      items: [
        {
          id: 1,

          title: "CloudyMeter",

          type: "Solução IoT + React + Java",

          image: "/projects/saas.jpg",

          link:
            "https://github.com/carlosManoelWendorff1/cloudyMeter",

          demo: false,
        },

        {
          id: 2,

          title: "Java OAuth2 Server",

          type: "Backend & APIs",

          image: "/projects/api.jpg",

          link:
            "https://github.com/carlosManoelWendorff1/Oauth2Server",

          demo: false,
        },

        {
          id: 3,

          title: "Bank Login Web",

          type: "Frontend",

          image: "/projects/microservices.jpg",

          link:
            "https://github.com/carlosManoelWendorff1/bank-login-web",

          demo: false,
        },
      ],
    },

    experience: {
      title: "Experiência Profissional",

      subtitle:
        "Minha jornada e contribuições",

      items: [
        {
          company: "WEG",

          role:
            "Engenheiro de Software Full Stack",

          period: "dezembro 2024 - Presente",

          duration: "1 ano e 6 meses",

          location:
            "Jaraguá do Sul, SC, Brasil",

          description:
            "Desenvolvimento de aplicações multisistemas full-stack para ambientes corporativos, atuando na criação de soluções escaláveis, seguras e integradas para diferentes equipes e plataformas.",

          technologies: [
            "Java",
            "Spring Boot",
            "React",
            "Next.js",
            "Python",
            "Design Systems",
            "Microservices",
            "Docker",
            "Kubernetes",
            "PostgreSQL",
            "CI/CD",
          ],

          responsibilities: [
            "Desenvolvimento de aplicações full-stack corporativas integradas",

            "Criação e manutenção de biblioteca React Design System",

            "Implementação de melhorias e modernização de sistemas existentes",

            "Desenvolvimento de plataforma de gestão de vulnerabilidades construída do zero",

            "Construção de subsistemas para ingestão, sincronização e processamento de dados",

            "Centralização de informações através de aplicações Java distribuídas",

            "Colaboração com múltiplas equipes e arquiteturas corporativas",
          ],
        },

        {
          company: "V2COM",

          role:
            "Bolsista de Pesquisa em Inovações Tecnológicas",

          period:
            "outubro 2022 - dezembro 2024",

          duration: "2 anos e 3 meses",

          location:
            "Santa Catarina, Brasil",

          description:
            "Pesquisa e desenvolvimento de soluções tecnológicas inovadoras voltadas para IoT, automação e sistemas distribuídos.",

          technologies: [
            "Python",
            "IoT",
            "Research",
            "Data Analysis",
            "Prototyping",
            "Java",
            "Quarkus",
            "Angular",
            "React",
          ],

          responsibilities: [
            "Desenvolvimento de protótipos para soluções IoT",

            "Pesquisa e análise de tecnologias emergentes",

            "Colaboração em projetos de inovação tecnológica",

            "Documentação técnica e relatórios de pesquisa",
          ],
        },

        {
          company: "NAXI Fibra",

          role:
            "Suporte Técnico de Redes",

          period:
            "março 2022 - setembro 2022",

          duration: "7 meses",

          location:
            "Jaraguá do Sul, SC, Brasil",

          description:
            "Suporte técnico especializado em redes de telecomunicações.",

          technologies: [
            "Networking",
            "Customer Support",
            "Troubleshooting",
            "TCP/IP",
          ],

          responsibilities: [
            "Atendimento técnico ao cliente",

            "Resolução de problemas de rede",

            "Configuração de equipamentos",

            "Suporte interno para equipe de redes",
          ],
        },
      ],
    },

    education: {
      title: "Formação Acadêmica",

      items: [
        {
          institution:
            "UDESC - Universidade do Estado de Santa Catarina",

          degree:
            "Mestrado em Computação Aplicada",

          period:
            "2026 - Presente",

          description:
            "Pesquisa focada em computação paralela e distribuída, arquiteturas escaláveis e otimização de performance para sistemas de alta demanda.",
        },

        {
          institution:
            "Católica de Santa Catarina - Centro Universitário",

          degree:
            "Bacharelado em Engenharia de Software",

          period:
            "fevereiro 2022 - dezembro 2025",

          description:
            "Formação completa em engenharia de software com foco em desenvolvimento, arquitetura e engenharia de sistemas.",
        },

        {
          institution:
            "SENAI/SC - Serviço Nacional de Aprendizagem Industrial",

          degree:
            "Formação Técnica",

          period:
            "2020 - dezembro 2021",

          description:
            "Formação técnica com ênfase em áreas industriais e tecnológicas.",
        },
      ],
    },
  },

  en: {
    psx: {
      introLabel: "Intro: a bedroom at night with a TV on",
      clickTv: "CLICK THE TV",
      skip: "SKIP INTRO [ESC]",
      title: "SOFTWARE ENGINEER",
      hint: "↑↓ NAVIGATE    ENTER SELECT",
      back: "◄ ESC BACK",
      demoLabel: "Demo mode: a little rooftop runner game playing itself",
      leave: { title: "LEAVE THE PORTFOLIO?", body: "You will be taken to another page, in a new tab:", yes: "► CONTINUE", no: "CANCEL" },
      contact: {
        kicker: "OPTIONS",
        title: "CONTACT",
        message: "MESSAGE",
        online: "ONLINE",
        open: "OPEN",
        cv: "RESUME",
        cvDesc: "Full resume as a PDF.",
        cvFile: "/resume-carlos-wendorff.pdf",
        hint: "↑↓ NAVIGATE    ENTER OPEN",
      },
      about: {
        kicker: "CHARACTER STATUS",
        title: "ABOUT",
        avatarAlt: "Carlos's GitHub profile picture",
        class: "CLASS",
        base: "BASE",
        guild: "GUILD",
        quest: "CURRENT QUEST",
        training: "TRAINING",
        status: "STATUS",
        skills: "SKILLS",
      },
      experience: {
        kicker: "STAGE SELECT",
        title: "EXPERIENCE",
        phase: "STAGE",
        loot: "ITEMS COLLECTED",
        hint: "←→ CHOOSE STAGE",
      },
      projects: {
        kicker: "MEMORY CARD · SLOT 1",
        title: "PROJECTS",
        blocks: "BLOCKS",
        stars: "STARS",
        open: "OPEN ON GITHUB",
        noDesc: "No description.",
        hint: "↑↓ CHOOSE SAVE    ENTER OPEN ON GITHUB",
      },
      menu: [
        { label: "PROJECTS", screen: "projects", kicker: "MEMORY CARD SAVES", desc: "3 saved projects: IoT, APIs and frontend. Open a save to see the stack and links." },
        { label: "EXPERIENCE", screen: "experience", kicker: "STAGE SELECT", desc: "3 stages: NAXI Fibra, V2COM and WEG." },
        { label: "ABOUT", screen: "about", kicker: "CHARACTER STATUS", desc: "Full stack engineer, Java + React, Master's student in Applied Computing at UDESC." },
        { label: "CONTACT", screen: "contact", kicker: "OPTIONS", desc: "Email, LinkedIn and GitHub. Open to new opportunities." },
      ],
    },
    hello: "👋 HI, I'M",

    role: "Software Engineer",

    roleJob:
      "Full Stack Software Engineer",

    roleLang:
      "Java • React • Distributed Systems",

    explore: "EXPLORE",

    desc:
      "I develop scalable enterprise full-stack applications using Java, React, and distributed architectures. My work focuses on multisystem platforms, design systems, and solutions built around performance, security, and scalability.",

    projects: "View Projects",

    madeWithLove: "Made with",

    used:
      "using Next.js, Tailwind and Shadcn UI",

    technologiesUsed:
      "Technologies and Skills",

    resp:
      "Main Responsibilities",

    oportunities:
      "Seeking new opportunities",

    menu: [
      "Home",
      "Expertise",
      "Projects",
      "Experience",
      "Contact",
    ],

    contact: {
      title: "Let's Connect",

      subtitle:
        "I'm always open to new opportunities and connections",

      email: "Email",
      linkedin: "LinkedIn",
      github: "GitHub",

      location:
        "📍 Jaraguá do Sul, Santa Catarina, Brazil",

      availability:
        "Open to new opportunities",

      cta:
        "Let's build something amazing together?",

      copyright:
        "© {year} Carlos Manoel Wendorff. All rights reserved.",

      form: {
        title: "Send a message",

        description:
          "Fill out the form below and I'll get back to you as soon as possible",

        name: "Name",
        email: "Email",
        subject: "Subject",
        message: "Message",

        optional: "(optional)",
        required: "*",

        sendButton: "Send Message",
        sending: "Sending...",

        directEmailButton:
          "Use Direct Email",

        successTitle:
          "Message sent successfully!",

        successMessage:
          "I'll get back to you soon. Thank you!",

        error:
          "Error sending message. Try again or reach me on LinkedIn.",

        validationError:
          "Please fill in all required fields.",

        placeholder: {
          name: "Your name",
          email: "your@email.com",

          subject:
            "What would you like to talk about?",

          message:
            "Hello Carlos, I'd like to discuss...",
        },
      },

      cards: {
        linkedin: {
          title: "LinkedIn",

          description:
            "Connect professionally and view my experience",
        },

        github: {
          title: "GitHub",

          description:
            "Explore my projects, contributions and source code",
        },
      },

      info: {
        location: "Location",

        locationDetails:
          "Jaraguá do Sul, SC<br />Brazil - Remote available",

        directEmail:
          "Direct Email",

        directEmailLink:
          "Click to send directly",

        availability:
          "Availability",

        availabilityDetails:
          "Open to new opportunities<br />Freelance and long-term projects",
      },

      footer: {
        email: "Email",
        linkedin: "LinkedIn",
        github: "GitHub",

        madeWith:
          "Made with",

        using:
          "using Next.js, Tailwind and Shadcn UI",
      },
    },

    expertise: {
      title: "My Expertise",

      subtitle:
        "Technologies and skills I apply daily",

      items: [
        {
          title: "Frontend",

          desc:
            "React, Next.js, TypeScript, Tailwind CSS, Framer Motion",

          icon: "Layout",

          color:
            "from-blue-500 to-cyan-400",
        },

        {
          title: "Backend & APIs",

          desc:
            "Java, Spring Boot, Quarkus, REST APIs, GraphQL, Hibernate",

          icon: "Server",

          color:
            "from-purple-500 to-pink-500",
        },

        {
          title:
            "Architecture & DevOps",

          desc:
            "Microservices, Kubernetes, Docker, CI/CD and distributed systems",

          icon: "Cloud",

          color:
            "from-orange-500 to-red-500",
        },
      ],
    },

    work: {
      title: "Projects",

      subtitle:
        "Work I've developed and participated in",

      viewProject:
        "View Project",

      items: [
        {
          id: 1,

          title: "CloudyMeter",

          type:
            "IoT Solution + React + Java",

          image:
            "/projects/saas.jpg",

          link:
            "https://github.com/carlosManoelWendorff1/cloudyMeter",

          demo: false,
        },

        {
          id: 2,

          title:
            "Java OAuth2 Server",

          type:
            "Backend & APIs",

          image:
            "/projects/api.jpg",

          link:
            "https://github.com/carlosManoelWendorff1/Oauth2Server",

          demo: false,
        },

        {
          id: 3,

          title:
            "Bank Login Web",

          type: "Frontend",

          image:
            "/projects/microservices.jpg",

          link:
            "https://github.com/carlosManoelWendorff1/bank-login-web",

          demo: false,
        },
      ],
    },
experience: {
  title: "Professional Experience",

  subtitle:
    "My journey and contributions",

  items: [
    {
      company: "WEG",

      role:
        "Full Stack Software Engineer",

      period:
        "December 2024 - Present",

      duration:
        "1 year and 6 months",

      location:
        "Jaraguá do Sul, SC, Brazil",

      description:
        "Development of enterprise multisystem full-stack applications, building scalable, secure, and integrated solutions across different teams and platforms.",

      technologies: [
        "Java",
        "Spring Boot",
        "React",
        "Next.js",
        "Python",
        "Design Systems",
        "Microservices",
        "Docker",
        "Kubernetes",
        "PostgreSQL",
        "CI/CD",
      ],

      responsibilities: [
        "Development of integrated enterprise full-stack applications",

        "Creation and maintenance of a React Design System library",

        "Implementation of improvements and modernization of existing systems",

        "Development of a vulnerability management platform built from scratch",

        "Creation of subsystems for data ingestion, synchronization, and processing",

        "Centralization of information through distributed Java applications",

        "Collaboration across multiple teams and enterprise architectures",
      ],
    },

    {
      company: "V2COM",

      role:
        "Technology Innovation Research Scholar",

      period:
        "October 2022 - December 2024",

      duration:
        "2 years and 3 months",

      location:
        "Santa Catarina, Brazil",

      description:
        "Research and development of innovative technological solutions focused on IoT, automation, and distributed systems.",

      technologies: [
        "Python",
        "IoT",
        "Research",
        "Data Analysis",
        "Prototyping",
        "Java",
        "Quarkus",
        "Angular",
        "React",
      ],

      responsibilities: [
        "Development of prototypes for IoT solutions",

        "Research and analysis of emerging technologies",

        "Collaboration on innovation projects",

        "Technical documentation and research reports",
      ],
    },

    {
      company: "NAXI Fibra",

      role:
        "Network Technical Support",

      period:
        "March 2022 - September 2022",

      duration:
        "7 months",

      location:
        "Jaraguá do Sul, SC, Brazil",

      description:
        "Specialized technical support for telecommunications networks.",

      technologies: [
        "Networking",
        "Customer Support",
        "Troubleshooting",
        "TCP/IP",
      ],

      responsibilities: [
        "Technical customer support",

        "Network problem resolution",

        "Equipment configuration",

        "Internal support for network team",
      ],
    },
  ],
},

education: {
  title: "Academic Background",

  items: [
    {
      institution:
        "UDESC - Santa Catarina State University",

      degree:
        "Master’s Degree in Applied Computer Science",

      period:
        "2026 - Present",

      description:
        "Research focused on parallel and distributed computing, scalable architectures, and performance optimization for high-demand systems.",
    },

    {
      institution:
        "Católica de Santa Catarina - University Center",

      degree:
        "Bachelor's Degree in Software Engineering",

      period:
        "February 2022 - December 2025",

      description:
        "Comprehensive education in software engineering focused on development, architecture, and systems engineering.",
    },

    {
      institution:
        "SENAI/SC - National Industrial Learning Service",

      degree:
        "Technical Training",

      period:
        "2020 - December 2021",

      description:
        "Technical education focused on industrial and technological areas.",
    },
  ],
},

  },
};
