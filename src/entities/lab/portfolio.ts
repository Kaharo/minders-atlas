import type { Bilingual } from '@/shared/i18n';

/**
 * Четыре направления работы и корпоративные ИИ-продукты, которыми Қанат руководил у работодателя (КТЖ).
 * Продукты — опыт основателя, а не проекты или клиенты minders lab. Показатели использования — из отчёта о портфеле на 1 декабря 2026 года (учёт с июня), по решению Қаната. Без скриншотов.
 */
const b = (ru: string, en: string): Bilingual => ({ ru, en });
const n = (s: string): Bilingual => ({ ru: s, en: s });
export type DirectionId = 'assistants' | 'experts' | 'agents' | 'platforms';
export interface Direction {
  id: DirectionId; icon: 'agents' | 'evaluation' | 'models' | 'products'; palette: string[];
  title: Bilingual; line: Bilingual; about: Bilingual; items: { name: Bilingual; text: Bilingual; stats?: Stat[] }[];
}
export interface Stat { value: number; label: Bilingual }

/** Сводные показатели ИИ-сервисов за период учёта. */
export const TOTALS: Stat[] = [
  { value: 11195, label: b('пользователей', 'users') },
  { value: 52231, label: b('обращение к сервисам', 'requests served') },
  { value: 28, label: b('проектов в портфеле', 'projects in the portfolio') }
];

export const DIRECTIONS: Direction[] = [
  {
    id: 'assistants', icon: 'agents', palette: ['#365CF5', '#239DE9', '#2BB3A8'], title: b('Ассистенты', 'Assistants'),
    line: b('Помогают сотруднику в его задаче: отвечают, пишут, переводят.', 'Help a person with their task: answer, draft, translate.'),
    about: b('Ассистент работает рядом с человеком. Сотрудник ставит задачу и принимает результат, ассистент берёт на себя рутину.', 'An assistant works next to a person. The employee sets the task and accepts the result; the assistant takes the routine.'),
    items: [
      { name: n('ChatKTZ'), text: b('Корпоративная платформа для работы с языковыми моделями.', 'Enterprise platform for working with language models.'), stats: [{ value: 9727, label: b('пользователей', 'users') }, { value: 28711, label: b('запросов', 'requests') }] },
      { name: n('Тілмаш'), text: b('Перевод текстов и документов на трёх языках.', 'Text and document translation across three languages.'), stats: [{ value: 21742, label: b('документа', 'documents') }, { value: 37061, label: b('страница', 'pages') }] },
      { name: b('Ассистент поездной бригады', 'Train crew assistant'), text: b('Ответы на вопросы бригады со ссылкой на норму.', 'Answers crew questions with a reference to the rule.') },
      { name: n('AssistantCDAC'), text: b('Вопросы к загруженным документам, чаты и заметки.', 'Questions over uploaded documents, chats and notes.') },
      { name: n('MeetingKTZ'), text: b('Расшифровка совещаний с репликами и таймкодами.', 'Meeting transcripts with speakers and timecodes.') }
    ]
  },
  {
    id: 'experts', icon: 'evaluation', palette: ['#7650F5', '#B04BD8', '#E9456F'], title: b('Эксперты', 'Experts'),
    line: b('Знают одну предметную область и проверяют материалы по её правилам.', 'Know one domain and review materials by its rules.'),
    about: b('Эксперт отличается от ассистента глубиной: он настроен на одну область, её документы и нормы, и даёт заключение с основанием.', 'An expert differs from an assistant in depth: it is tuned to one domain, its documents and rules, and gives a grounded opinion.'),
    items: [
      { name: b('Эксперты для Совета директоров', 'Board experts'), text: b('Экспертиза материалов к заседаниям по четырём направлениям.', 'Reviews board materials across four areas of expertise.'), stats: [{ value: 1327, label: b('пользователей', 'users') }, { value: 1117, label: b('запросов', 'requests') }] },
      { name: n('SafeRail · TrafficSafety'), text: b('Анализ происшествий и нарушений по данным подразделений.', 'Incident and violation analysis from operational data.') },
      { name: n('Expert Strategist'), text: b('Стратегия, ESG и ключевые показатели.', 'Strategy, ESG and key performance indicators.') },
      { name: n('CostTrack'), text: b('Операционно-финансовая отчётность: проверка данных и анализ расходов.', 'Operating and financial reporting: data checks and cost analysis.') },
      { name: n('Semafor'), text: b('Проверка технических спецификаций для закупок по критериям.', 'Checks procurement specifications against set criteria.') }
    ]
  },
  {
    id: 'agents', icon: 'models', palette: ['#F5B83D', '#F07A3A', '#E9456F'], title: b('Агенты', 'Agents'),
    line: b('Выполняют задачу сами: от запроса до готового результата.', 'Do the task themselves, from request to finished result.'),
    about: b('Агент автономен: получает цель, сам проходит шаги и отдаёт готовый результат. Человек проверяет итог, а не каждый шаг.', 'An agent is autonomous: it takes a goal, runs the steps itself and returns a finished result. A person checks the outcome, not every step.'),
    items: [
      { name: n('KTZ-BA'), text: b('Строит модель бизнес-процесса по описанию или нормативному документу.', 'Builds a business process model from a description or a regulation.') },
      { name: b('Генератор ТЗ и ТРП', 'Spec generator'), text: b('Готовит техническое задание и технорабочий проект по стандарту.', 'Drafts technical specifications and design documents to standard.') },
      { name: n('Assistant CKM'), text: b('Сверяет заявку с планом закупок и заполняет шаблон.', 'Reconciles a request with the procurement plan and fills the template.') },
      { name: n('Pulse AI'), text: b('По запросу находит поезд, станцию или вагон и готовит справку.', 'Finds a train, station or wagon on request and prepares a brief.') }
    ]
  },
  {
    id: 'platforms', icon: 'products', palette: ['#2BB3A8', '#239DE9', '#7650F5'], title: b('Платформы', 'Platforms'),
    line: b('Общая основа: данные, модели и конструктор приложений.', 'The shared base: data, models and an app builder.'),
    about: b('Платформа — основа, на которой работают ассистенты, эксперты и агенты: данные, модели внутри периметра и инструменты для новых приложений.', 'A platform is the base that assistants, experts and agents run on: data, models inside the perimeter and tools for new apps.'),
    items: [
      { name: n('SDR Smart Data Rail'), text: b('Операционная обстановка на железнодорожной сети: карта, история и прогноз.', 'Live operations picture of the rail network: map, history and forecast.') },
      { name: n('KTZ Apps'), text: b('Конструктор рабочих приложений по описанию процесса.', 'Builds work apps from a plain-language process description.') },
      { name: n('IT Hub'), text: b('Хранилище материалов проекта, процессы, ТЗ и расчёт бюджета.', 'Project workspace: documents, processes, specs and budgeting.') },
      { name: b('ОКО', 'OKO'), text: b('Архитектурный портал и цифровая модель компании.', 'Architecture portal and a digital model of the company.') },
      { name: n('EDI tracker'), text: b('Проверка электронных накладных и поездных ведомостей.', 'Checks electronic waybills and train documents.') },
      { name: n('Bolzhau'), text: b('Инструменты для казахского языка: текст, распознавание речи и перевод.', 'Tools for the Kazakh language: text, speech recognition and translation.') }
    ]
  }
];
