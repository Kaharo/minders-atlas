import type { Bilingual } from '@/shared/i18n';

/**
 * Команда: резюме в том же виде, что у основателя. Источник — резюме самих участников.
 * Телефоны и личная почта на сайт не выносятся. Опыт у работодателей — это опыт людей, а не проекты или клиенты minders lab.
 */
const b = (ru: string, en: string): Bilingual => ({ ru, en });
export interface PersonRow { when: Bilingual; org: Bilingual; role?: Bilingual; text?: Bilingual }
export interface Person {
  id: string; first: Bilingual; last: Bilingual; initials: string; title: Bilingual; palette: string[];
  city: Bilingual; statement: Bilingual; skills: Bilingual[];
  career: PersonRow[]; projects: PersonRow[]; education: PersonRow[];
  links: { href: string; label: string }[];
}

export const PEOPLE: Person[] = [
  {
    id: 'mariyam', first: b('Мариям', 'Mariyam'), last: b('Абу', 'Abu'), initials: 'MA', title: b('AI Engineer · LLM, RAG и MLOps', 'AI Engineer · LLM, RAG & MLOps'), palette: ['#7650F5', '#365CF5', '#239DE9'],
    city: b('Астана, Казахстан', 'Astana, Kazakhstan'),
    statement: b('Строит LLM- и RAG-системы от архитектуры до эксплуатации: локальный инференс, безопасность, CI/CD и наблюдаемость.', 'Ships LLM and RAG systems end to end: architecture, self-hosted inference, security, CI/CD and observability.'),
    skills: [b('RAG и поиск', 'RAG & retrieval'), b('Локальный инференс LLM', 'Self-hosted LLM serving'), b('MLOps и CI/CD', 'MLOps & CI/CD'), b('Оценка качества LLM', 'LLM evaluation'), b('NLP для казахского языка', 'Kazakh-language NLP')],
    career: [
      { when: b('2026 – сейчас', '2026 – present'), org: b('Казахстан темир жолы (КТЖ)', 'Kazakhstan Temir Zholy (KTZ)'), role: b('Главный менеджер, AI/ML-инженер', 'Chief Manager, AI/ML Engineer'), text: b('Архитектор и технический лидер более чем 20 ИИ-систем на собственном GPU-кластере. Юридический RAG-ассистент с гибридным поиском и переранжированием, архитектура которого повторно использована для ассистентов по кадрам, стратегии и закупкам. Перевод документов на казахский, русский и английский: 160 страниц за 20 минут вместо 3 часов. Карта диспетчера с ИИ-ассистентом. Инженерный стандарт команды и план мощностей до 2029 года.', 'Architect and technical lead of 20+ AI systems on a self-hosted GPU cluster. A legal RAG assistant with hybrid search and reranking, its architecture reused for HR, strategy and procurement assistants. Kazakh, Russian and English document translation: 160 pages in 20 minutes instead of 3 hours. A dispatcher map with an AI assistant. The team’s engineering standard and a capacity plan to 2029.') },
      { when: b('2025 – сейчас', '2025 – present'), org: b('Bolzhau Tech', 'Bolzhau Tech'), role: b('Ведущий AI/ML-разработчик', 'Lead AI/ML Developer'), text: b('Ведёт разработку моделей от подготовки данных и экспериментов до готовности к развёртыванию. Прототип распознавания длинных аудиозаписей на казахском языке на основе Whisper.', 'Leads model development from data preparation and experiments to deployment-ready models. Prototyped a Whisper-based pipeline for long-form Kazakh audio.') },
      { when: b('2024 – 2026', '2024 – 2026'), org: b('Центр поддержки цифрового правительства', 'Digital Government Support Center'), role: b('Бизнес-аналитик, ML-инженер', 'Business Analyst, ML Engineer'), text: b('Прототип RAG для государственной отчётности с дообучением LoRA. Модели предиктивного ввода для казахского языка: около 30% меньше нажатий. Бот автоматизации для Telegram, почты и календаря.', 'A RAG prototype for government reporting with LoRA fine-tuning. Kazakh predictive-text models: about 30% fewer keystrokes. An automation bot across Telegram, mail and calendar.') }
    ],
    projects: [
      { when: b('2026', '2026'), org: b('Мультиагентный помощник письма на казахском', 'Multi-agent Kazakh writing assistant'), text: b('Оркестратор направляет каждое слово лучшему агенту: проверка орфографии, исправление, предсказание. Открытый пакет для воспроизводимой оценки поиска ошибок.', 'An orchestrator routes each typed word to the best agent: spell-check, correction, prediction. An open-source package for reproducible evaluation of error detection.') },
      { when: b('2026', '2026'), org: b('Публикация, IEEE SIST 2026', 'Publication, IEEE SIST 2026'), text: b('Протокол оценки предиктивного ввода для казахского языка, устойчивого к морфологии, на n-граммной модели.', 'Evaluation protocol for morphology-tolerant predictive text in Kazakh using an n-gram model.') },
      { when: b('2023', '2023'), org: b('Публикация, IEEE', 'Publication, IEEE'), text: b('Экспертная ML-система для распознавания эмоций в тексте.', 'An ML expert system for recognising emotions in text.') }
    ],
    education: [
      { when: b('2025 – 2027', '2025 – 2027'), org: b('Магистратура, Computer Science & Engineering, Astana IT University', 'M.Sc. Computer Science & Engineering, Astana IT University') },
      { when: b('2021 – 2024', '2021 – 2024'), org: b('Бакалавр с отличием, Computer Science, Astana IT University', 'B.Sc. with honours, Computer Science, Astana IT University'), text: b('Семестр по обмену в Kyungpook National University, Южная Корея.', 'Exchange semester at Kyungpook National University, South Korea.') }
    ],
    links: []
  },
  {
    id: 'zhandos', first: b('Жандос', 'Zhandos'), last: b('Сейткалиев', 'Seitkaliyev'), initials: 'ZS', title: b('AI Engineer · LLM-инфраструктура и агенты', 'AI Engineer · LLM infrastructure & agents'), palette: ['#365CF5', '#239DE9', '#7650F5'],
    city: b('Астана, Казахстан', 'Astana, Kazakhstan'),
    statement: b('Разворачивает и сопровождает LLM в закрытом контуре, строит RAG-агентов и автоматизацию на Python. До этого полтора года в аналитике данных в EY.', 'Deploys and runs LLMs inside a closed perimeter, builds RAG agents and Python automation. Before that, a year and a half in data analytics at EY.'),
    skills: [b('LLM-инфраструктура', 'LLM infrastructure'), b('RAG и вызов инструментов', 'RAG & tool calling'), b('Оценка и наблюдаемость', 'Evaluation & observability'), b('Анализ данных', 'Data analysis'), b('Бизнес-анализ', 'Business analysis')],
    career: [
      { when: b('2026 – сейчас', '2026 – present'), org: b('Казахстан темир жолы (КТЖ)', 'Kazakhstan Temir Zholy (KTZ)'), role: b('AI Engineer', 'AI Engineer'), text: b('Разворачивает и сопровождает LLM на GPU-серверах в закрытом корпоративном контуре. Разработал сервис маршрутизации между несколькими моделями: для каждого запроса выбирается подходящая. Разрабатывает оценщики качества ответов, настроил мониторинг и трассировку. Работает над ChatKTZ, корпоративным ИИ-чатом с вызовом инструментов.', 'Deploys and runs LLMs on GPU servers inside a closed corporate perimeter. Built a routing service across several models that picks the right one for each request. Builds answer-quality evaluators and set up monitoring and tracing. Works on ChatKTZ, a corporate AI chat with tool calling.') },
      { when: b('2024 – 2026', '2024 – 2026'), org: b('EY (Ernst & Young)', 'EY (Ernst & Young)'), role: b('Аналитик данных', 'Data Analyst'), text: b('Аудит и анализ данных для казахстанских и международных компаний. Приложения на Python и макросы, которые сократили время обработки данных и автоматизировали проверку аудиторских доказательств.', 'Audit and data analysis for Kazakhstani and international companies. Python applications and macros that cut data processing time and automated checks of audit evidence.') }
    ],
    projects: [
      { when: b('Проект', 'Project'), org: b('Smart Yield Predictor', 'Smart Yield Predictor'), text: b('Прогноз урожайности сельскохозяйственных культур и текстовые аналитические отчёты на основе прогноза.', 'Crop yield forecasting with written analytical reports generated from the forecast.') },
      { when: b('2026', '2026'), org: b('Публикация, International Journal of Information and Communication Technologies', 'Publication, International Journal of Information and Communication Technologies'), text: b('Соавтор статьи о прогнозировании урожайности методами машинного обучения.', 'Co-author of a paper on machine-learning yield forecasting.') },
      { when: b('2025', '2025'), org: b('Публикация, Central Asian Scientific Journal', 'Publication, Central Asian Scientific Journal'), text: b('Первый автор статьи о прогнозировании урожайности плодов и овощей.', 'First author of a paper on forecasting fruit and vegetable yields.') }
    ],
    education: [
      { when: b('2024 – 2026', '2024 – 2026'), org: b('Магистр, Computer Science and Engineering, Astana IT University', 'M.Sc. Computer Science and Engineering, Astana IT University') },
      { when: b('2021 – 2024', '2021 – 2024'), org: b('Бакалавр, Computer Science, Astana IT University', 'B.Sc. Computer Science, Astana IT University') }
    ],
    links: [{ href: 'https://github.com/ZhandosSeitkaliyev', label: 'github.com/ZhandosSeitkaliyev' }]
  },
  {
    id: 'dinmukhamed', first: b('Дінмұхамед', 'Dinmukhamed'), last: b('Құсайын', 'Kussaiyn'), initials: 'DK', title: b('AI/ML Developer · ИИ-агенты и бизнес-анализ', 'AI/ML Developer · AI agents & business analysis'), palette: ['#239DE9', '#7650F5', '#365CF5'],
    city: b('Астана, Казахстан', 'Astana, Kazakhstan'),
    statement: b('Разрабатывает ИИ-агентов и автоматизацию и сам описывает процессы, которые они меняют: требования, модели «как есть» и «как будет».', 'Builds AI agents and automation and maps the processes they change himself: requirements, as-is and to-be models.'),
    skills: [b('ИИ-агенты на LLM', 'LLM agents'), b('Бизнес-анализ и BPMN', 'Business analysis & BPMN'), b('OCR, речь и прогнозные модели', 'OCR, speech & forecasting models'), b('Развёртывание моделей на GPU', 'Model deployment on GPU'), b('Backend и интеграции', 'Backend & integrations')],
    career: [
      { when: b('2026 – сейчас', '2026 – present'), org: b('Казахстан темир жолы (КТЖ)', 'Kazakhstan Temir Zholy (KTZ)'), role: b('AI/ML Software Developer', 'AI/ML Software Developer'), text: b('Разрабатывает ИИ-агентов и LLM-решения для автоматизации внутренних процессов, модели распознавания документов и прогнозирования. Разворачивает модели на GPU-серверах, пишет backend-сервисы и интеграции с корпоративными системами. Собирает требования и моделирует процессы в BPMN.', 'Builds AI agents and LLM solutions that automate internal processes, plus document recognition and forecasting models. Deploys models on GPU servers, writes backend services and integrations with corporate systems. Gathers requirements and models processes in BPMN.') },
      { when: b('2025 – 2026', '2025 – 2026'), org: b('Центр поддержки цифрового правительства', 'Digital Government Support Center'), role: b('Middle AI Expert', 'Middle AI Expert'), text: b('ИИ-агенты и модули автоматизации для внутренних и межведомственных сценариев: обработка запросов, генерация документов, помощники для аналитиков. Требования и процессные модели для государственных органов.', 'AI agents and automation modules for internal and cross-agency scenarios: request handling, document generation, assistants for analysts. Requirements and process models for government bodies.') },
      { when: b('Ранее', 'Earlier'), org: b('Bolzhau Tech', 'Bolzhau Tech'), role: b('ML и NLP', 'ML & NLP'), text: b('Компоненты для казахского языка: предиктивный ввод, прототипы распознавания речи и текста. Прототипы сервисов и пилотные запуски.', 'Kazakh-language components: predictive text, speech and text recognition prototypes. Service prototypes and pilot launches.') }
    ],
    projects: [
      { when: b('Проект', 'Project'), org: b('BPMN-генератор', 'BPMN generator'), text: b('Строит BPMN-диаграмму по текстовому описанию процесса и ускоряет подготовку процессных моделей к согласованию.', 'Builds a BPMN diagram from a text description of a process and speeds up preparing process models for sign-off.') }
    ],
    education: [
      { when: b('2024 – 2026', '2024 – 2026'), org: b('Магистр, Computer Science and Engineering, Astana IT University', 'M.Sc. Computer Science and Engineering, Astana IT University') },
      { when: b('2021 – 2024', '2021 – 2024'), org: b('Бакалавр, Computer Science, Astana IT University', 'B.Sc. Computer Science, Astana IT University') }
    ],
    links: [{ href: 'https://github.com/dimashshs', label: 'github.com/dimashshs' }]
  }
];
export const personById = (id: string | undefined) => PEOPLE.find(p => p.id === id);
