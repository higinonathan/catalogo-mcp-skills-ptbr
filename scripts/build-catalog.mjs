import fs from 'node:fs';
import path from 'node:path';

const ROOT = 'C:/Users/natha/.gemini/antigravity/scratch/toolcatch-mcp-skills-ptbr';
const featuredRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/featured-raw.json'), 'utf8'));
const allToolsRaw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/all-tools-raw.json'), 'utf8'));

// Nichos oficiais do catalogo (sem emojis, icones feitos em SVG no frontend)
export const NICHES = [
  { id: 'modelos', label: 'Modelos & Chats de IA', desc: 'Assistentes de conversa, pesquisa e raciocínio geral (Claude, ChatGPT, Gemini, DeepSeek, Grok e outros).' },
  { id: 'locais', label: 'Modelos Locais', desc: 'Ferramentas para rodar modelos no seu computador, fine-tuning e pesos abertos (Ollama, LM Studio, llama.cpp, Gemma 4).' },
  { id: 'design', label: 'Design & Imagens', desc: 'Geração e edição de imagens, UI/UX, sistemas de design, apresentações, tipografia, CSS e identidade visual.' },
  { id: 'edicao', label: 'Vídeo, Voz & Mídia', desc: 'Geração e edição de vídeo, áudio, música, voz, transcrição, legendas e animação.' },
  { id: 'ferramentas', label: 'Agentes & Engenharia', desc: 'Agentes de código, IDEs, depuração, testes, revisão de código, CLIs e SDKs.' },
  { id: 'automacao', label: 'Automação & Navegador', desc: 'Controle de navegador, scraping, workflows, Notion, GitHub, Slack e integrações em nuvem.' },
  { id: 'seguranca', label: 'Segurança', desc: 'Auditoria de código, pentest, compliance, mapeamento MITRE/OWASP e proteção de agentes.' },
  { id: 'arquitetura', label: 'Arquitetura & Grafos', desc: 'Diagramas interativos, grafos de conhecimento, fluxogramas, draw.io, Mermaid e visualização.' },
  { id: 'dados', label: 'Dados & Memória', desc: 'Bancos SQL, Supabase, RAG, embeddings, leitura de PDFs, planilhas e memória persistente.' },
  { id: 'marketing', label: 'Marketing & Conteúdo', desc: 'Copywriting, tradução, revisão de texto, SEO, anúncios, CRO e crescimento.' },
  { id: 'ciencia', label: 'Ciência & Pesquisa', desc: 'Busca acadêmica, artigos científicos, cadernos de pesquisa, biologia, química e análise técnica.' },
  { id: '3d', label: '3D & Jogos', desc: 'Blender, modelagem CAD, shaders, WebGL, motores de jogo e criação de mundos interativos.' },
  { id: 'colecoes', label: 'Coleções & Harnesses', desc: 'Pacotes completos de skills, diretórios, templates multi-agente e registros curados.' }
];

const NICHE_RULES = [
  ['seguranca', /\b(security|cyber|cybersecurity|pentest|audit|auditing|vuln|vulnerability|mitre|owasp|attack|threat|forensic|malware|auth|oauth|secret|secrets|compliance|ctf|red[- ]?team|exploit|firewall|sandbox|sentinel|appsec|secops|devsecops)\b/i],
  ['3d', /\b(blender|3d|cad|mesh|godot|unity|unreal|three\.js|threejs|shader|glsl|opengl|webgl|sculta|game[- ]?dev|gamedev|sprite|physics engine|roblox|voxel)\b/i],
  ['locais', /\b(ollama|lm[- ]?studio|llama\.cpp|llamacpp|gguf|vllm|exllama|mlx|local[- ]llm|local model|self[- ]hosted llm|unsloth|open[- ]webui|quantiz)\b/i],
  ['edicao', /\b(video|audio|music|voice|tts|stt|whisper|ffmpeg|remotion|podcast|caption|captions|subtitle|media|movie|film|youtube|tiktok|instagram|sound|speech|transcri|dubbing|sora|veo|kling|lipsync|lip-sync|comfyui|stable video)\b/i],
  ['design', /\b(design|ui|ux|figma|css|tailwind|frontend|component|components|shadcn|icon|icons|font|typography|color|palette|brand|branding|poster|slide|slides|deck|presentation|canva|storyboard|theme|layout|aesthetic|lookbook|taste|mockup|wireframe|image|photo|upscale|inpaint|diffusion|flux|sdxl|midjourney)\b/i],
  ['arquitetura', /\b(diagram|diagrams|draw\.io|drawio|mermaid|excalidraw|architecture|knowledge[- ]?graph|graph|flowchart|mindmap|uml|visualiz|chart|charts|plot|c4|archify|graphify)\b/i],
  ['marketing', /\b(marketing|seo|copywriting|ads|cro|sales|growth|content|social|tweet|twitter|reddit|linkedin|email|newsletter|humanizer|writing|blog|essay|outreach|crm|analytics|positioning|conversion)\b/i],
  ['ciencia', /\b(science|scientific|biology|chemistry|physics|medical|clinical|research|arxiv|paper|papers|academic|literature|math|quantum|bioinform|genomic|protein|lab\b|biotech|medicine)\b/i],
  ['automacao', /\b(browser|playwright|puppeteer|selenium|chrome|devtools|scrape|scraping|crawl|crawler|firecrawl|automation|automate|workflow|workflows|n8n|zapier|webhook|bot|telegram|discord|slack|whatsapp|calendar|notion|obsidian|jira|linear|github|gitlab|deploy|cloud|docker|k8s|kubernetes|terraform|cloudflare)\b/i],
  ['dados', /\b(database|sql|postgres|postgresql|mysql|sqlite|mongo|mongodb|redis|supabase|vector|embedding|embeddings|rag|memory|context|knowledge|pdf|ocr|excel|csv|spreadsheet|data|etl|warehouse|bigquery|snowflake|parquet|duckdb)\b/i],
  ['colecoes', /\b(awesome|collection|catalog|directory|registry|marketplace|curated|list of|leaderboard|skills\.sh|harness|multi-agent|template|templates|pack|bundle|starter|ecc)\b/i],
  ['ferramentas', /\b(code|coding|cli|mcp|skill|skills|agent|agents|debug|debugging|test|testing|tdd|review|lint|refactor|compiler|rust|python|typescript|node|api|rest|graphql|sdk|git|ide|cursor|claude|codex|gemini|llm|prompt|token|compress|search|index|ast)\b/i]
];

const SHELF_DEFAULT_NICHE = {
  models: 'modelos',
  Models: 'modelos',
  'agents-code': 'ferramentas',
  'Agents and code': 'ferramentas',
  video: 'edicao',
  Video: 'edicao',
  images: 'design',
  Images: 'design',
  'voice-music': 'edicao',
  'Voice and music': 'edicao',
  'local-models': 'locais',
  'Local models': 'locais',
  'research-text': 'ciencia',
  'Research and text': 'ciencia',
  'mcp-skills': 'ferramentas',
  'MCP and skills': 'ferramentas'
};

const SHELF_PT = {
  models: 'Modelos & Chat',
  Models: 'Modelos & Chat',
  'agents-code': 'Agentes & Código',
  'Agents and code': 'Agentes & Código',
  video: 'Vídeo',
  Video: 'Vídeo',
  images: 'Imagens',
  Images: 'Imagens',
  'voice-music': 'Voz & Música',
  'Voice and music': 'Voz & Música',
  'local-models': 'Modelos Locais',
  'Local models': 'Modelos Locais',
  'research-text': 'Pesquisa & Texto',
  'Research and text': 'Pesquisa & Texto',
  'mcp-skills': 'MCP e Skills',
  'MCP and skills': 'MCP e Skills'
};

function classifyRepoNiche(name, owner, desc, shelf) {
  // Para prateleiras muito especificas, preserva a intencao do ToolCatch
  if (shelf === 'video' || shelf === 'voice-music') return 'edicao';
  if (shelf === 'images') return 'design';
  if (shelf === 'local-models') return 'locais';
  const hay = `${name} ${owner} ${desc}`.toLowerCase();
  for (const [id, re] of NICHE_RULES) {
    if (re.test(hay)) return id;
  }
  return SHELF_DEFAULT_NICHE[shelf] || 'ferramentas';
}

function parseStars(str) {
  if (!str) return 0;
  const s = String(str).trim().toLowerCase().replace(',', '.');
  if (s.endsWith('m')) return Math.round(parseFloat(s) * 1_000_000);
  if (s.endsWith('k')) return Math.round(parseFloat(s) * 1_000);
  const n = parseInt(s.replace(/[^\d]/g, ''), 10);
  return Number.isFinite(n) ? n : 0;
}

function formatStarsPt(n) {
  if (n >= 100000) return `${Math.round(n / 1000)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.', ',').replace(',0', '')}k`;
  return String(n);
}

const PHRASE_MAP = [
  [/\bOpen-source\b/gi, 'Open source'],
  [/\bopen source\b/gi, 'open source'],
  [/\bMCP server for\b/gi, 'Servidor MCP para'],
  [/\bMCP server that\b/gi, 'Servidor MCP que'],
  [/\bMCP server to\b/gi, 'Servidor MCP para'],
  [/\bMCP server\b/gi, 'Servidor MCP'],
  [/\bAgent skill for\b/gi, 'Skill de agente para'],
  [/\bAgent skill that\b/gi, 'Skill de agente que'],
  [/\bAgent skills for\b/gi, 'Skills de agente para'],
  [/\bAI agent skill\b/gi, 'Skill de agente de IA'],
  [/\bA collection of\b/gi, 'Coleção de'],
  [/\bA curated list of\b/gi, 'Lista curada de'],
  [/\bCurated list of\b/gi, 'Lista curada de'],
  [/\bClaude Code skills\b/gi, 'skills para Claude Code'],
  [/\bfor Claude Code\b/gi, 'para Claude Code'],
  [/\bfor AI agents\b/gi, 'para agentes de IA'],
  [/\bfor coding agents\b/gi, 'para agentes de código'],
  [/\bTurn any\b/gi, 'Transforma qualquer'],
  [/\bAllows AI agents to\b/gi, 'Permite que agentes de IA'],
  [/\bLets AI agents\b/gi, 'Permite que agentes de IA'],
  [/\bEnables AI agents to\b/gi, 'Permite que agentes de IA'],
  [/\bConnects AI agents to\b/gi, 'Conecta agentes de IA a'],
  [/\bLightweight\b/gi, 'Leve'],
  [/\bProduction-grade\b/gi, 'Nível de produção'],
  [/\bSelf-hosted\b/gi, 'Auto-hospedado'],
  [/\bReal-time\b/gi, 'Em tempo real'],
  [/\bCross-platform\b/gi, 'Multiplataforma'],
  [/\bCommand-line\b/gi, 'Linha de comando'],
  [/\bKnowledge graph\b/gi, 'grafo de conhecimento'],
  [/\bCode review\b/gi, 'revisão de código'],
  [/\bDesign system\b/gi, 'sistema de design'],
  [/\bDocumentation\b/gi, 'documentação'],
  [/\bWorkflows\b/gi, 'fluxos de trabalho'],
  [/\bAutomation\b/gi, 'automação'],
  [/\bSecurity\b/gi, 'segurança'],
  [/\bDatabase\b/gi, 'banco de dados'],
  [/\bBrowser\b/gi, 'navegador'],
  [/\bSpreadsheets?\b/gi, 'planilhas'],
  [/\bLocal-first\b/gi, 'local-first'],
  [/\bChat assistant for\b/gi, 'Assistente de chat para'],
  [/\bAI video generator\b/gi, 'Gerador de vídeo com IA'],
  [/\bAI image generator\b/gi, 'Gerador de imagem com IA'],
  [/\bText-to-speech\b/gi, 'Texto para voz'],
  [/\bSpeech-to-text\b/gi, 'Voz para texto'],
  [/\bbilled yearly\b/gi, 'no plano anual'],
  [/\bbilled annually\b/gi, 'no plano anual'],
  [/\/month\b/gi, '/mês'],
  [/\/year\b/gi, '/ano'],
  [/\/user\b/gi, '/usuário'],
  [/\/seat\b/gi, '/assento'],
  [/\bNone found\b/gi, 'Sem plano pago'],
  [/\bNot shown on the official page\b/gi, 'Não informado na página oficial'],
  [/\bNot stated\b/gi, 'Não informado'],
  [/\bPay as you go\b/gi, 'Paga por uso']
];

function cleanText(s) {
  return String(s || '')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\u2014/g, ', ')
    .replace(/\u2013/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function adaptPt(raw) {
  let txt = cleanText(raw);
  for (const [re, rep] of PHRASE_MAP) txt = txt.replace(re, rep);
  return cleanText(txt);
}

const TOOL_NICHE_OVERRIDE = {
  notion: 'automacao',
  granola: 'automacao',
  gamma: 'design',
  'beautiful-ai': 'design',
  grammarly: 'marketing',
  deepl: 'marketing',
  perplexity: 'ciencia',
  'gemini-notebook': 'ciencia',
  elicit: 'ciencia',
  consensus: 'ciencia',
  'semantic-scholar': 'ciencia',
  kagi: 'ciencia'
};

// Traducoes manuais para os 13 destaques originais de MCP e Skills
const FEATURED_PT = {
  'github-mcp-server': {
    name: 'GitHub MCP Server', maker: 'GitHub', owner: 'github', niche: 'automacao',
    pricing: 'gratuita', priceShort: 'Gratuita',
    priceDetail: 'Servidor open source (MIT), hospedado ou local. Funciona com conta gratuita do GitHub.',
    paidOption: 'Sem plano pago obrigatório',
    descPt: 'Permite que um agente de IA leia repositórios, abra issues, gerencie pull requests e acompanhe workflows do GitHub Actions diretamente.',
    whenToUse: 'Quando você quer que o agente revise código, faça triagem de issues ou acompanhe builds sem sair do chat.',
    catchPt: 'Exige OAuth ou token pessoal e pode gravar nos repositórios. Conceda permissões mínimas ou ative o modo --read-only.',
    officialUrl: 'https://github.com/github/github-mcp-server', githubUrl: 'https://github.com/github/github-mcp-server', license: 'MIT'
  },
  'playwright-mcp': {
    name: 'Playwright MCP', maker: 'Microsoft', owner: 'microsoft', niche: 'automacao',
    pricing: 'gratuita', priceShort: 'Gratuita',
    priceDetail: 'Open source (Apache-2.0). Requer Node.js 20 ou mais recente.',
    paidOption: 'Sem plano pago',
    descPt: 'Entrega ao agente um navegador controlável usando snapshots da árvore de acessibilidade em vez de depender só de capturas de tela.',
    whenToUse: 'Para automatizar testes ponta a ponta, preencher formulários e navegar em sites dinâmicos com precisão.',
    catchPt: 'A documentação alerta que não é uma barreira de segurança isolada. A ferramenta run-code equivale a execução remota de código.',
    officialUrl: 'https://github.com/microsoft/playwright-mcp', githubUrl: 'https://github.com/microsoft/playwright-mcp', license: 'Apache-2.0'
  },
  'chrome-devtools-mcp': {
    name: 'Chrome DevTools MCP', maker: 'Google', owner: 'ChromeDevTools', niche: 'ferramentas',
    pricing: 'gratuita', priceShort: 'Gratuita',
    priceDetail: 'Open source (BSD-3-Clause). Requer Node.js LTS e navegador Chrome.',
    paidOption: 'Sem plano pago',
    descPt: 'Deixa o agente inspecionar DOM, rede, console, depurar erros e coletar traces de performance em uma aba real do Chrome.',
    whenToUse: 'Para diagnosticar lentidão, erros de CSS/JS e gargalos de Core Web Vitals direto no navegador aberto.',
    catchPt: 'O agente pode ver e alterar dados do navegador. Estatísticas de uso são enviadas ao Google se você não desativar o opt-out.',
    officialUrl: 'https://github.com/ChromeDevTools/chrome-devtools-mcp', githubUrl: 'https://github.com/ChromeDevTools/chrome-devtools-mcp', license: 'BSD-3-Clause'
  },
  'context7': {
    name: 'Context7', maker: 'Upstash', owner: 'upstash', niche: 'dados',
    pricing: 'freemium', priceShort: 'Freemium · US$ 10/mês',
    priceDetail: 'Plano grátis com 1.000 chamadas de API/mês em repositórios públicos e mais 20 bônus por dia.',
    paidOption: 'Pro a partir de US$ 10/assento/mês',
    descPt: 'Alimenta agentes de código com documentação atualizada e exemplos específicos por versão de biblioteca, evitando APIs antigas.',
    whenToUse: 'Em projetos com frameworks recentes (Next.js, Tailwind, React, Supabase) onde o modelo pode alucinar métodos desatualizados.',
    catchPt: 'Parte da documentação vem da comunidade, sem garantia formal de exatidão ou segurança. O backend não é open source.',
    officialUrl: 'https://context7.com/plans', githubUrl: 'https://github.com/upstash/context7', license: 'Open Source / SaaS'
  },
  'figma-mcp-server': {
    name: 'Figma MCP server', maker: 'Figma', owner: 'figma', niche: 'design',
    pricing: 'freemium', priceShort: 'Freemium · US$ 15/mês',
    priceDetail: 'Plano Starter gratuito com até 20 chamadas de leitura por mês. Ferramentas de escrita têm regra separada.',
    paidOption: 'US$ 15/mês por assento Dev (ou US$ 12/mês anual)',
    descPt: 'Conecta agentes de IA a arquivos do Figma para ler componentes, gerar código fiel ao layout e escrever elementos no canvas.',
    whenToUse: 'Para transformar telas e design systems do Figma em código React/CSS mantendo tokens e espaçamentos exatos.',
    catchPt: 'Limites maiores exigem assento pago Dev ou Full. Escrever fora de rascunhos exige assento Full.',
    officialUrl: 'https://developers.figma.com/docs/figma-mcp-server', githubUrl: null, license: 'Proprietário'
  },
  'notion-mcp': {
    name: 'Notion MCP', maker: 'Notion', owner: 'makenotion', niche: 'automacao',
    pricing: 'freemium', priceShort: 'Freemium · US$ 12/mês',
    priceDetail: 'O Notion oferece plano gratuito; os recursos de MCP dependem do plano e das permissões do workspace.',
    paidOption: 'Plus por US$ 12/assento/mês (ou US$ 10/mês anual)',
    descPt: 'Permite que o assistente pesquise, crie e edite páginas e bancos de dados diretamente no seu workspace do Notion.',
    whenToUse: 'Para organizar documentação, notas de reunião, tarefas e bases de conhecimento sem copiar e colar manualmente.',
    catchPt: 'As ferramentas conectadas atuam com todas as permissões da sua conta no Notion.',
    officialUrl: 'https://developers.notion.com/docs/mcp', githubUrl: null, license: 'Proprietário'
  },
  'supabase-mcp': {
    name: 'Supabase MCP server', maker: 'Supabase', owner: 'supabase-community', niche: 'dados',
    pricing: 'freemium', priceShort: 'Freemium · US$ 25/mês',
    priceDetail: 'Plano Free com banco de 500 MB por projeto, 50 mil usuários ativos/mês e até 2 projetos ativos.',
    paidOption: 'Pro a partir de US$ 25/mês',
    descPt: 'Dá ao assistente acesso para gerenciar tabelas, consultar configurações e executar queries SQL em projetos Supabase.',
    whenToUse: 'Durante o desenvolvimento de APIs e SaaS para modelar schema, testar migrations e revisar políticas RLS.',
    catchPt: 'Leia o guia de segurança antes de ativar. Restrinja o acesso com read_only e project_ref. Projetos grátis pausam após 1 semana parados.',
    officialUrl: 'https://supabase.com/pricing', githubUrl: 'https://github.com/supabase-community/supabase-mcp', license: 'Open Source / SaaS'
  },
  'stripe-mcp': {
    name: 'Stripe MCP', maker: 'Stripe', owner: 'stripe', niche: 'dados',
    pricing: 'paga-uso', priceShort: 'Paga por uso · 2,9% + US$ 0,30',
    priceDetail: 'Sem taxa fixa de adesão ou mensalidade de setup; cobram apenas as taxas normais de transação.',
    paidOption: '2,9% + US$ 0,30 por cobrança aprovada no cartão doméstico',
    descPt: 'Oferece ferramentas para agentes lerem e alterarem dados da conta Stripe, além de pesquisar documentação oficial de pagamentos.',
    whenToUse: 'Para integrar checkout, assinaturas, webhooks e depurar eventos de cobrança direto pelo agente.',
    catchPt: 'Pode alterar dados reais em produção; mantenha a aprovação manual de chamadas ativa. Chaves secretas de acesso total deixam de valer em 11/01/2027.',
    officialUrl: 'https://docs.stripe.com/mcp', githubUrl: null, license: 'Proprietário'
  },
  'firecrawl-mcp': {
    name: 'Firecrawl MCP', maker: 'Firecrawl', owner: 'firecrawl', niche: 'automacao',
    pricing: 'freemium', priceShort: 'Freemium · US$ 19/mês',
    priceDetail: '1.000 créditos/mês gratuitos e 2 requisições simultâneas. Endpoint sem chave oferece scrape, busca e parse com limite baixo.',
    paidOption: 'Hobby a partir de US$ 19/mês',
    descPt: 'Permite que agentes pesquisem, façam scraping, rastreiem sites completos e extraiam texto limpo de páginas web e PDFs.',
    whenToUse: 'Para coletar documentação, páginas de referência ou transformar sites em Markdown limpo para o contexto da IA.',
    catchPt: 'Crawl, map e recursos avançados exigem conta ou chave de API. Os limites de taxa do plano grátis são reduzidos.',
    officialUrl: 'https://www.firecrawl.dev/pricing', githubUrl: 'https://github.com/firecrawl/firecrawl-mcp-server', license: 'Open Source / SaaS'
  },
  'anthropic-skills': {
    name: 'Anthropic Skills', maker: 'Anthropic', owner: 'anthropics', niche: 'colecoes',
    pricing: 'gratuita', priceShort: 'Gratuita',
    priceDetail: 'Repositório público gratuito para leitura e uso. O plano gratuito do Claude também lista suporte a skills.',
    paidOption: 'Sem plano pago',
    descPt: 'Coleção oficial de exemplo da Anthropic com Agent Skills para documentos, design, código e fluxos de trabalho.',
    whenToUse: 'Para aprender o formato padrão de skills e adaptar exemplos prontos de alta qualidade ao seu agente.',
    catchPt: 'Fornecido para demonstração e estudo. Confira a licença e leia os arquivos de cada skill antes de habilitar.',
    officialUrl: 'https://github.com/anthropics/skills', githubUrl: 'https://github.com/anthropics/skills', license: 'Variada'
  },
  'superpowers': {
    name: 'Superpowers', maker: 'obra', owner: 'obra', niche: 'ferramentas',
    pricing: 'gratuita', priceShort: 'Gratuita',
    priceDetail: 'Totalmente grátis sob licença MIT. Compatível com Claude Code, Codex, Cursor e outros agentes.',
    paidOption: 'Sem plano pago',
    descPt: 'Pacote de skills que guia agentes de programação por um fluxo estruturado de design, planejamento, testes e revisão.',
    whenToUse: 'Quando o agente costuma pular etapas e você quer disciplina de especificação, plano e validação antes de codar.',
    catchPt: 'Cada agente exige sua própria instalação. O acompanhante visual opcional carrega um logo que reporta a versão, a menos que seja desativado.',
    officialUrl: 'https://github.com/obra/superpowers', githubUrl: 'https://github.com/obra/superpowers', license: 'MIT'
  },
  'matt-pocock-skills': {
    name: 'Matt Pocock Skills', maker: 'Matt Pocock', owner: 'mattpocock', niche: 'ferramentas',
    pricing: 'gratuita', priceShort: 'Gratuita',
    priceDetail: 'Grátis sob licença MIT. Instala como plugin ou arquivos copiáveis editáveis.',
    paidOption: 'Sem plano pago',
    descPt: 'Conjunto enxuto de skills de engenharia de software para planejamento, TDD (test-driven development), depuração e code review.',
    whenToUse: 'Para quem prefere instruções diretas e curtas, fáceis de ler e personalizar no próprio repositório.',
    catchPt: 'Use apenas um método de instalação por agente para não duplicar skills. Arquivos copiados manualmente precisam ser atualizados à mão.',
    officialUrl: 'https://github.com/mattpocock/skills', githubUrl: 'https://github.com/mattpocock/skills', license: 'MIT'
  },
  'skills-sh': {
    name: 'skills.sh', maker: 'Vercel', owner: 'vercel-labs', niche: 'colecoes',
    pricing: 'gratuita', priceShort: 'Gratuita',
    priceDetail: 'Diretório gratuito com ranking e CLI open source para instalar skills.',
    paidOption: 'Sem plano pago',
    descPt: 'Diretório e leaderboard público de agent skills, instaláveis por linha de comando com a CLI open source da Vercel.',
    whenToUse: 'Para descobrir skills populares da comunidade e instalar pacotes direto no projeto via terminal.',
    catchPt: 'Qualidade e segurança das skills listadas não são garantidas; revise antes de instalar. A CLI envia telemetria anônima por padrão.',
    officialUrl: 'https://skills.sh/docs', githubUrl: 'https://github.com/vercel-labs/skills', license: 'Open Source'
  }
};

const TOOL_DESC_PT = {
  claude: 'Assistente de IA da Anthropic para escrita, pesquisa, análise de arquivos e código na web, desktop e celular.',
  gemini: 'Assistente do Google para perguntas, escrita e ideias integrado à sua conta Google e ao ecossistema Workspace.',
  chatgpt: 'Assistente da OpenAI para texto, voz, imagens, pesquisa profunda e tarefas do dia a dia.',
  deepseek: 'Modelo e chat de IA com forte desempenho em raciocínio e código, com acesso gratuito pela web.',
  grok: 'Assistente de IA da xAI com foco em respostas rápidas, geração de conteúdo e dados em tempo real.',
  kimi: 'Assistente da Moonshot AI voltado para leitura de documentos longos, pesquisa e conversas estendidas.',
  qwenwork: 'Assistente e suíte de trabalho com modelos Qwen para texto, código e tarefas de produtividade.',
  'mistral-vibe': 'Assistente europeu da Mistral para escrita, raciocínio e tarefas técnicas.',
  'meta-ai': 'Assistente de IA da Meta baseado em Llama, integrado a web e aplicativos do ecossistema Meta.',
  'microsoft-copilot': 'Assistente da Microsoft para busca, escrita e produtividade integrado ao Windows e Microsoft 365.',
  'duck-ai': 'Interface de chat focada em privacidade do DuckDuckGo para conversar com diferentes modelos de IA.',
  'z-ai': 'Assistente baseado nos modelos GLM para texto, código e automação.',
  'github-copilot': 'Assistente e agente de programação integrado ao VS Code, GitHub e IDEs para autocompletar e revisar código.',
  'claude-code': 'Agente de código da Anthropic no terminal que lê repositórios inteiros, edita arquivos e roda comandos.',
  v0: 'Gerador de interfaces web e componentes React/Tailwind da Vercel a partir de prompts em linguagem natural.',
  lovable: 'Construtor de aplicações web full-stack por conversa, com preview ao vivo e integração com Supabase e GitHub.',
  codex: 'Agente de engenharia de software da OpenAI para escrever código, corrigir bugs e abrir pull requests.',
  replit: 'Ambiente de desenvolvimento na nuvem com agente de IA que cria, executa e hospeda aplicações completas.',
  'grok-build': 'IDE e ambiente de programação assistido por IA para editar projetos e acelerar refatorações.',
  opencode: 'Agente de código open source no terminal compatível com múltiplos provedores de modelos.',
  antigravity: 'Ambiente agêntico de desenvolvimento do Google com agentes para planejar, codar, testar e navegar.',
  devin: 'Engenheiro de software autônomo que planeja tarefas, edita repositórios e executa testes em sandbox.',
  openhands: 'Plataforma open source de agentes autônomos de engenharia de software.',
  zed: 'Editor de código de alta velocidade em Rust com recursos colaborativos e integração nativa com agentes de IA.',
  runway: 'Plataforma de geração e edição de vídeo com IA para cenas cinematográficas, VFX e controle de câmera.',
  heygen: 'Gerador de vídeos com avatares realistas, tradução de vídeo e sincronização labial para apresentações e marketing.',
  'kling-ai': 'Gerador de vídeo e imagem com IA focado em movimento realista e cenas longas.',
  capcut: 'Editor de vídeo popular para desktop, web e celular com legendas automáticas e recursos de IA.',
  descript: 'Editor de vídeo e podcast baseado em transcrição de texto, remoção de pausas e clonagem de voz.',
  synthesia: 'Plataforma corporativa para criar vídeos de treinamento e apresentação com avatares de IA.',
  'google-flow': 'Estúdio de criação de vídeo cinematográfico com IA do Google usando modelos Veo.',
  pika: 'Ferramenta de geração e modificação criativa de vídeos curtos com IA.',
  opusclip: 'Recorta vídeos longos automaticamente em Shorts/Reels verticais com legendas e pontuação de retenção.',
  higgsfield: 'Plataforma de geração de vídeo e efeitos visuais de câmera com IA para criadores.',
  pixverse: 'Gerador de vídeo com IA com estilos variados e animação a partir de texto ou imagem.',
  'wan-2-2': 'Modelo open source de geração de vídeo de alta qualidade que pode ser executado localmente.',
  figma: 'Ferramenta colaborativa líder para design de interfaces, protótipos e design systems.',
  'gemini-nano-banana': 'Geração e edição rápida de imagens com IA integrada ao Gemini.',
  'chatgpt-images': 'Geração e edição conversacional de imagens diretamente dentro do ChatGPT.',
  'adobe-firefly': 'Suíte de IA generativa da Adobe para imagens, preenchimento generativo e ativos comerciais seguros.',
  ideogram: 'Gerador de imagens com IA conhecido pela alta precisão na renderização de textos e tipografia.',
  'leonardo-ai': 'Plataforma para geração de imagens, texturas, assets de jogos e controle de estilo com IA.',
  recraft: 'Gerador de ilustrações, vetores SVG, ícones e mockups com consistência de marca.',
  krea: 'Ferramenta em tempo real para geração, upscale e edição criativa de imagens e vídeos com IA.',
  photoroom: 'Editor de fotos para e-commerce e produtos com remoção de fundo e criação de cenários por IA.',
  magnific: 'Plataforma de upscale, detalhamento e geração de imagens de alta resolução.',
  flux: 'Família de modelos de geração de imagem da Black Forest Labs com alta fidelidade e opção open-weight.',
  'qwen-image': 'Modelo open source de geração e edição de imagens da família Qwen.',
  suno: 'Gerador de músicas completas com voz, letra e instrumental a partir de prompts de texto.',
  elevenlabs: 'Plataforma referência em síntese de voz natural, clonagem de voz e efeitos sonoros com IA.',
  'fish-audio': 'Síntese e clonagem de voz com suporte multilíngue e baixa latência.',
  cartesia: 'Modelos de voz em tempo real de baixíssima latência para agentes conversacionais.',
  kokoro: 'Modelo open source leve e rápido de conversão de texto em fala (TTS) que roda localmente.',
  'wispr-flow': 'Ditado por voz com IA que transforma fala em texto formatado em qualquer aplicativo do computador.',
  superwhisper: 'Aplicativo de ditado local e em nuvem para macOS/iOS com transcrição rápida e formatação.',
  whisper: 'Modelo open source da OpenAI para transcrição e tradução automática de áudio em vários idiomas.',
  deepgram: 'API de transcrição de fala em tempo real e voz para texto paga por minuto de uso.',
  assemblyai: 'API de transcrição, resumo e análise de áudio para desenvolvedores paga por hora de áudio.',
  otter: 'Assistente de reuniões que grava, transcreve e gera resumos com tarefas automaticamente.',
  'google-flow-music': 'Criação de trilhas e músicas com IA dentro do ecossistema criativo do Google.',
  ollama: 'Ferramenta mais popular para baixar e executar modelos de IA localmente via terminal ou API.',
  'lm-studio': 'Aplicativo desktop com interface visual para descobrir, baixar e rodar LLMs locais em GGUF/MLX.',
  jan: 'Alternativa open source ao ChatGPT que roda 100% offline no computador.',
  'llama-cpp': 'Motor de inferência em C/C++ para rodar modelos de linguagem em CPU e GPU com máxima eficiência.',
  unsloth: 'Biblioteca open source que acelera fine-tuning e reduz uso de memória VRAM em modelos locais.',
  'open-webui': 'Interface web open source auto-hospedada estilo ChatGPT para Ollama e APIs compatíveis com OpenAI.',
  notion: 'Workspace tudo-em-um para notas, documentos, wikis e bancos de dados com recursos de IA integrados.',
  perplexity: 'Motor de resposta e pesquisa com IA que cita fontes da web em tempo real.',
  gamma: 'Criador de apresentações, documentos e páginas web prontas com IA a partir de um resumo.',
  'gemini-notebook': 'Caderno de pesquisa com IA do Google para conversar com PDFs, vídeos, sites e gerar resumos em áudio.',
  elicit: 'Assistente de pesquisa acadêmica que busca artigos científicos, extrai dados e resume evidências.',
  consensus: 'Mecanismo de busca científica que responde perguntas diretamente com base em artigos revisados por pares.',
  'semantic-scholar': 'Base acadêmica gratuita com busca semântica e citações para milhões de artigos científicos.',
  kagi: 'Motor de busca pago sem anúncios com foco em privacidade e resumos opcionais por IA.',
  granola: 'Bloco de notas com IA para reuniões que combina anotações manuais com transcrição limpa.',
  grammarly: 'Revisor de escrita em inglês e assistente de tom e clareza para e-mails, docs e navegador.',
  deepl: 'Tradutor de alta precisão e reescritor de texto em dezenas de idiomas.',
  'beautiful-ai': 'Ferramenta de apresentações com layouts inteligentes e regras automáticas de design.'
};

function classifyToolPricing(t) {
  const paid = String(t.pairs?.['cheapest paid'] || '').trim();
  const for0 = String(t.pairs?.['for $0'] || '').trim();
  const lowerPaid = paid.toLowerCase();

  if (!paid || lowerPaid === 'none found') {
    return {
      pricing: 'gratuita',
      priceShort: 'Gratuita',
      priceDetail: for0 ? adaptPt(for0) : 'Sem plano pago listado na página oficial.',
      paidOption: 'Sem plano pago obrigatório'
    };
  }
  if (lowerPaid.includes('pay as you go') || lowerPaid.includes('api from $')) {
    const shortMatch = paid.match(/\$[0-9.,]+(?:\/[a-zA-Z]+|\s+per\s+[a-zA-Z]+)?/);
    const unit = shortMatch ? shortMatch[0].replace('$', 'US$ ').replace(' per ', ' por ') : 'por uso';
    return {
      pricing: 'paga-uso',
      priceShort: `Paga por uso · ${unit}`,
      priceDetail: for0 ? adaptPt(for0) : 'Cobrança conforme consumo real de API.',
      paidOption: adaptPt(paid)
    };
  }
  const hasFree = for0 && !/^(none|no free|paid only)/i.test(for0);
  const priceMatch = paid.match(/(?:US\$|CAD \$|€|\$)\s?[0-9.,]+(?:\/(?:month|year|mo|yr|user|seat|mês))?/i);
  const cleanPrice = priceMatch
    ? priceMatch[0].replace(/^\$/, 'US$ ').replace('/month', '/mês').replace('/year', '/ano').replace('/user', '/usuário').replace('/seat', '/assento')
    : (lowerPaid.includes('not shown') ? 'Consulte planos' : adaptPt(paid.slice(0, 32)));

  if (!hasFree) {
    return {
      pricing: 'paga',
      priceShort: `Paga · ${cleanPrice}`,
      priceDetail: 'Sem plano gratuito listado na verificação oficial.',
      paidOption: adaptPt(paid)
    };
  }
  return {
    pricing: 'freemium',
    priceShort: `Freemium · ${cleanPrice}`,
    priceDetail: adaptPt(for0),
    paidOption: adaptPt(paid)
  };
}

const TOP_REPO_PT = {
  'affaan-m/ECC': 'Sistema de otimização de performance para harnesses de agentes. Reúne skills, instintos, memória, segurança e desenvolvimento guiado por pesquisa para Claude Code, Codex, Opencode e Cursor.',
  'nextlevelbuilder/ui-ux-pro-max-skill': 'Skill de IA focada em inteligência de design para construir interfaces UI/UX consistentes em múltiplas plataformas e frameworks.',
  'Graphify-Labs/graphify': 'Transforma qualquer base de código, documentação, schemas SQL, configs e PDFs em um grafo de conhecimento consultável via skill /graphify.',
  'Leonxlnx/taste-skill': 'Coleção de skills de gosto visual para agentes de código: direção de arte, imagens de referência e checagem no navegador para evitar páginas genéricas de IA.',
  'addyosmani/agent-skills': 'Skills de engenharia de software de nível de produção organizadas por Addy Osmani para agentes de programação.',
  'tt-a1i/archify': 'Converte ideias, planos ou bases de código em diagramas interativos ou resumos de uma página, com 10 tipos de diagrama, diagnóstico de arquitetura e walkthrough de PR.',
  'koala73/worldmonitor': 'Painel open source de inteligência global em tempo real com API REST e servidor MCP cobrindo geopolítica, mercados e risco por país.',
  'mvanhorn/last30days-skill': 'Skill de pesquisa social agêntica que analisa os últimos 30 dias sobre qualquer tema no Reddit, X, YouTube, TikTok, Hacker News e mais de 15 fontes.',
  'blader/humanizer': 'Skill que remove sinais típicos de escrita gerada por IA e deixa o texto mais natural, direto e humano.',
  'headroomlabs-ai/headroom': 'Comprime saídas de ferramentas, logs, arquivos e trechos de RAG antes de chegarem ao LLM, economizando de 20% a 95% de tokens sem perder a resposta.',
  'coreyhaines31/marketingskills': 'Skills de marketing para agentes de IA cobrindo CRO, copywriting, SEO, analytics e engenharia de crescimento.',
  'emilkowalski/skills': 'Skills criadas por Emil Kowalski para designers e engenheiros focadas em polimento de interface, microinterações e movimento.',
  'ayghri/i-have-adhd': 'Skill que impede o agente de enterrar a resposta no meio de parágrafos longos, priorizando saídas objetivas e fáceis de escanear.',
  'K-Dense-AI/scientific-agent-skills': 'Biblioteca de skills científicas para transformar agentes em assistentes de pesquisa, com mais de 177 fluxos validados para ciência e dados.',
  'obsidianmd/obsidian-skills': 'Ensina o agente a trabalhar com o Obsidian e formatos abertos como Markdown, Bases e JSON Canvas.',
  'DeusData/codebase-memory-mcp': 'Inteligência de código local para desenvolvedores e agentes. Conecta código, docs e infraestrutura em um grafo persistente com ferramentas MCP.',
  'LibreChat-AI/LibreChat': 'Plataforma de IA open source e self-hosted com acesso unificado a OpenAI, Claude, Gemini, DeepSeek e modelos locais, incluindo agentes, MCP e skills.',
  'zhayujie/CowAgent': 'Assistente pessoal e harness de agentes open source que planeja tarefas, executa skills e mantém memória e base de conhecimento.',
  'wshobson/agents': 'Plugins, agentes, skills e comandos em Markdown adaptados para Claude Code, Codex CLI, Cursor, OpenCode, Antigravity CLI e GitHub Copilot.',
  'ahujasid/mcp-for-blender': 'Plugin comunitário para controlar o Blender 3D usando LLMs via servidor MCP (não afiliado oficialmente à Blender Foundation).',
  'wrong-nebula/sculta': 'Motor de modelagem 3D em Rust puro (1,2 MB) para agentes de IA, alternativa leve ao Blender headless com modelagem B-rep, CLI e MCP.',
  'mukul975/Anthropic-Cybersecurity-Skills': '817 skills estruturadas de cibersegurança mapeadas para MITRE ATT&CK, NIST CSF 2.0, MITRE ATLAS, D3FEND, NIST AI RMF e MITRE F3.',
  'DayuanJiang/next-ai-draw-io': 'Cria e edita diagramas do draw.io por conversa com IA. Inclui app web, desktop e servidor MCP para Claude Code, Cursor, Codex e VS Code.',
  'davila7/claude-code-templates': 'Registro open source e CLI para componentes do Claude Code: agentes, comandos, skills, hooks, MCPs, configurações e mods.'
};

function classifyRepoPricing(desc, license) {
  const hay = (desc || '').toLowerCase();
  if (/\b(paid plan|subscription required|commercial license|enterprise pricing|requires paid)\b/.test(hay)) {
    return { pricing: 'paga', priceShort: 'Código aberto · Requer plano pago' };
  }
  if (/\b(api key|hosted|saas|cloud version|free tier|credits|billing|stripe|openai api|anthropic api|firecrawl|supabase|notion|figma)\b/.test(hay)) {
    return { pricing: 'freemium', priceShort: 'Gratuita (pode exigir API externa)' };
  }
  return { pricing: 'gratuita', priceShort: license ? `Gratuita · ${license}` : 'Gratuita · Open source' };
}

// 1) 13 destaques originais de MCP e Skills
const featuredMcpSlugs = new Set(featuredRaw.map((x) => x.slug));
const featuredMcp = featuredRaw.map((item) => {
  const pt = FEATURED_PT[item.slug];
  return {
    id: `feat-${item.slug}`,
    slug: item.slug,
    featured: true,
    origin: 'MCP e Skills',
    name: pt.name,
    maker: pt.maker,
    owner: pt.owner,
    niche: pt.niche,
    pricing: pt.pricing,
    priceShort: pt.priceShort,
    priceDetail: pt.priceDetail,
    paidOption: pt.paidOption,
    descPt: pt.descPt,
    descEn: cleanText(item.desc),
    whenToUse: pt.whenToUse,
    catchPt: pt.catchPt,
    officialUrl: pt.officialUrl,
    githubUrl: pt.githubUrl,
    license: pt.license,
    avatarUrl: pt.owner ? `https://github.com/${pt.owner}.png?size=96` : null,
    toolcatchUrl: `https://toolcatch.app/t/${item.slug}/`,
    stars: 0,
    starsLabel: ''
  };
});

// 2) Todas as 204 outras ferramentas verificadas dos 8 botoes
const featuredOther = allToolsRaw
  .filter((t) => !featuredMcpSlugs.has(t.slug) && !t.error)
  .map((t) => {
    const niche = TOOL_NICHE_OVERRIDE[t.slug] || SHELF_DEFAULT_NICHE[t.shelf] || 'ferramentas';
    const price = classifyToolPricing(t);
    const maker = cleanText(t.pairs?.['made by'] || 'ToolCatch');
    const ghOwner = t.githubUrl ? (t.githubUrl.match(/github\.com\/([^\/]+)/)?.[1] || null) : null;
    const license = cleanText(t.pairs?.license || (t.githubUrl ? 'Open source' : 'Proprietário'));
    const rawCatch = cleanText(t.catchText);
    const catchPt = rawCatch && !/(href=|target=|Post on X|Copy link|rel="noopener"|<\/?[a-z]+>)/i.test(rawCatch)
      ? adaptPt(rawCatch)
      : 'Confira limites e termos atualizados na página oficial.';
    return {
      id: `tool-${t.slug}`,
      slug: t.slug,
      featured: true,
      origin: SHELF_PT[t.shelf] || t.shelf,
      name: cleanText(t.title),
      maker,
      owner: ghOwner || maker,
      niche,
      pricing: price.pricing,
      priceShort: price.priceShort,
      priceDetail: price.priceDetail,
      paidOption: price.paidOption,
      descPt: TOOL_DESC_PT[t.slug] || adaptPt(t.desc),
      descEn: cleanText(t.desc),
      whenToUse: `Categoria no ToolCatch: ${SHELF_PT[t.shelf] || t.shelf}.`,
      catchPt,
      officialUrl: t.officialUrl,
      githubUrl: t.githubUrl || null,
      license,
      avatarUrl: `https://toolcatch.app/o/s/${t.slug}.webp`,
      toolcatchUrl: `https://toolcatch.app/t/${t.slug}/`,
      stars: 0,
      starsLabel: ''
    };
  });

const featured = [...featuredMcp, ...featuredOther];

// 3) Todos os 5.201 repositorios open-source dos 8 feeds JSON
const shelfOrder = ['video', 'images', 'voice-music', 'local-models', 'research-text', 'mcp-skills', 'agents-code'];
const seen = new Set();
const repos = [];
let idx = 0;

for (const shelf of shelfOrder) {
  const filePath = path.join(ROOT, `data/shelves/${shelf}.json`);
  if (!fs.existsSync(filePath)) continue;
  const rows = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  for (const row of rows) {
    const [name, owner, desc, url, starsStr, license] = row;
    const dedupeKey = String(url || `${owner}/${name}`).toLowerCase().replace(/\/+$/, '');
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const fullKey = `${owner}/${name}`;
    const stars = parseStars(starsStr);
    const niche = classifyRepoNiche(name, owner, desc, shelf);
    const descPt = TOP_REPO_PT[fullKey] || adaptPt(desc) || `Projeto open source de ${SHELF_PT[shelf] || 'ferramentas'} para uso com IA.`;
    const { pricing, priceShort } = classifyRepoPricing(desc, license);

    repos.push({
      id: `repo-${idx++}`,
      featured: false,
      origin: SHELF_PT[shelf] || shelf,
      name,
      owner,
      fullName: fullKey,
      niche,
      pricing,
      priceShort,
      descPt,
      descEn: cleanText(desc),
      isTranslated: Boolean(TOP_REPO_PT[fullKey]),
      githubUrl: url,
      officialUrl: url,
      license: license || 'Open source',
      stars,
      starsLabel: formatStarsPt(stars),
      avatarUrl: `https://github.com/${owner}.png?size=96`
    });
  }
}

// Ordena por estrelas por padrao
repos.sort((a, b) => b.stars - a.stars);

const nicheCounts = {};
for (const n of NICHES) nicheCounts[n.id] = 0;
for (const item of [...featured, ...repos]) nicheCounts[item.niche] = (nicheCounts[item.niche] || 0) + 1;

const pricingCounts = { gratuita: 0, freemium: 0, 'paga-uso': 0, paga: 0 };
for (const item of [...featured, ...repos]) pricingCounts[item.pricing] = (pricingCounts[item.pricing] || 0) + 1;

const output = {
  meta: {
    sourceUrl: 'https://toolcatch.app/tools/',
    updatedAt: '31/12/2026',
    checkedDate: '24/12/2026',
    totalFeatured: featured.length,
    totalRepos: repos.length,
    totalAll: featured.length + repos.length,
    nicheCounts,
    pricingCounts
  },
  niches: NICHES,
  featured,
  repos
};

fs.writeFileSync(path.join(ROOT, 'data/catalog.json'), JSON.stringify(output));
console.log('Generated catalog.json:', output.meta);
