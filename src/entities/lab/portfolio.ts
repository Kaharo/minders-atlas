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
  title: Bilingual; line: Bilingual; about: Bilingual; items: Item[];
}
export type StatIcon = 'community' | 'agents' | 'documents' | 'pages' | 'products';
export interface Stat { value: number; label: Bilingual; icon: StatIcon }
/** kind — тип (предметная область), wip — сервис ещё в работе, points — подробности для платформ. */
export interface Item { name: Bilingual; text: Bilingual; kind?: Bilingual; stats?: Stat[]; wip?: boolean; points?: Bilingual[] }
const users = (value: number): Stat => ({ value, icon: 'community', label: b('пользователей', 'users') });
const reqs = (value: number): Stat => ({ value, icon: 'agents', label: b('запросов', 'requests') });

/** Сводные показатели ИИ-сервисов за период учёта. */
export const TOTALS: Stat[] = [
  { value: 11195, icon: 'community', label: b('пользователей', 'users') },
  { value: 52231, icon: 'agents', label: b('обращение к сервисам', 'requests served') },
  { value: 28, icon: 'products', label: b('проектов в портфеле', 'projects in the portfolio') }
];

export const DIRECTIONS: Direction[] = [
  {
    id: 'assistants', icon: 'agents', palette: ['#365CF5', '#239DE9', '#2BB3A8'], title: b('Ассистенты', 'Assistants'),
    line: b('Помогают сотруднику в его задаче: отвечают, пишут, переводят.', 'Help a person with their task: answer, draft, translate.'),
    about: b('Ассистент работает рядом с человеком. Сотрудник ставит задачу и принимает результат, ассистент берёт на себя рутину.', 'An assistant works next to a person. The employee sets the task and accepts the result; the assistant takes the routine.'),
    items: [
      { name: n('ChatKTZ'), text: b('Корпоративная платформа для работы с языковыми моделями.', 'Enterprise platform for working with language models.'), stats: [users(9727), reqs(28711)] },
      { name: n('Тілмаш'), text: b('Перевод текстов и документов на трёх языках.', 'Text and document translation across three languages.'), stats: [{ value: 21742, icon: 'documents', label: b('документа', 'documents') }, { value: 37061, icon: 'pages', label: b('страница', 'pages') }] },
      { name: b('Ассистент поездной бригады', 'Train crew assistant'), text: b('Ответы на вопросы бригады со ссылкой на норму.', 'Answers crew questions with a reference to the rule.') },
      { name: n('MeetingKTZ'), text: b('Расшифровка совещаний с репликами и таймкодами.', 'Meeting transcripts with speakers and timecodes.') },
      { name: n('AssistantCDAC'), text: b('Вопросы к загруженным документам, чаты и заметки.', 'Questions over uploaded documents, chats and notes.'), wip: true }
    ]
  },
  {
    id: 'experts', icon: 'evaluation', palette: ['#7650F5', '#B04BD8', '#E9456F'], title: b('Эксперты', 'Experts'),
    line: b('Знают одну предметную область и проверяют материалы по её правилам.', 'Know one domain and review materials by its rules.'),
    about: b('Эксперт отличается от ассистента глубиной: он настроен на одну область, её документы и нормы, и даёт заключение с основанием.', 'An expert differs from an assistant in depth: it is tuned to one domain, its documents and rules, and gives a grounded opinion.'),
    items: [
      { name: n('Expert SD'), kind: b('Корпоративное управление', 'Corporate governance'), text: b('Экспертиза материалов к заседаниям Совета директоров.', 'Reviews materials for Board of Directors meetings.'), stats: [users(1327), reqs(1117)] },
      { name: n('Expert CFO'), kind: b('Финансы', 'Finance'), text: b('Проверка пакета документов по Плану развития.', 'Checks the Development Plan document package.') },
      { name: n('Expert IT'), kind: b('ИТ и цифровизация', 'IT and digital'), text: b('Экспертиза материалов по ИТ и цифровизации.', 'Reviews IT and digitalisation materials.') },
      { name: n('Expert HR'), kind: b('Кадры', 'People'), text: b('Кадровые документы и трудовое право.', 'HR documents and labour law.') },
      { name: n('CostTrack'), kind: b('Финансовая отчётность', 'Financial reporting'), text: b('Проверка данных отчётности и анализ расходов.', 'Checks reporting data and analyses costs.') },
      { name: n('Semafor'), kind: b('Закупки', 'Procurement'), text: b('Проверка технических спецификаций по критериям.', 'Checks technical specifications against set criteria.') },
      { name: n('Expert KazTemirTrans'), kind: b('Инвестиции', 'Investment'), text: b('Инвестиции в вагонный парк.', 'Investment in the wagon fleet.') },
      { name: n('SafeRail'), kind: b('Производственная безопасность', 'Occupational safety'), text: b('Анализ происшествий и нарушений по данным подразделений.', 'Incident and violation analysis from unit data.'), wip: true },
      { name: n('TrafficSafety'), kind: b('Безопасность движения', 'Traffic safety'), text: b('Анализ нарушений безопасности движения.', 'Analysis of traffic safety violations.'), wip: true },
      { name: n('Expert Strategist'), kind: b('Стратегия', 'Strategy'), text: b('Стратегия, ESG и ключевые показатели.', 'Strategy, ESG and key performance indicators.'), wip: true },
      { name: n('Expert NP'), kind: b('Новые проекты', 'New projects'), text: b('Инвестиционные проекты магистральной сети.', 'Investment projects of the mainline network.'), wip: true },
      { name: b('Эксперт логистики', 'Logistics expert'), kind: b('Логистика', 'Logistics'), text: b('Маршруты и договоры.', 'Routes and contracts.'), wip: true }
    ]
  },
  {
    id: 'agents', icon: 'models', palette: ['#F5B83D', '#F07A3A', '#E9456F'], title: b('Агенты', 'Agents'),
    line: b('Выполняют задачу сами: от запроса до готового результата.', 'Do the task themselves, from request to finished result.'),
    about: b('Агент автономен: получает цель, сам проходит шаги и отдаёт готовый результат. Человек проверяет итог, а не каждый шаг.', 'An agent is autonomous: it takes a goal, runs the steps itself and returns a finished result. A person checks the outcome, not every step.'),
    items: [
      { name: b('Генератор ТЗ и ТРП', 'Spec generator'), text: b('Готовит техническое задание и технорабочий проект по стандарту.', 'Drafts technical specifications and design documents to standard.') },
      { name: n('Assistant CKM'), text: b('Сверяет заявку с планом закупок и заполняет шаблон.', 'Reconciles a request with the procurement plan and fills the template.') },
      { name: n('Pulse AI'), text: b('По запросу находит поезд, станцию или вагон и готовит справку.', 'Finds a train, station or wagon on request and prepares a brief.') },
      { name: n('KTZ-BA'), text: b('Строит модель бизнес-процесса по описанию или нормативному документу.', 'Builds a business process model from a description or a regulation.'), wip: true }
    ]
  },
  {
    id: 'platforms', icon: 'products', palette: ['#2BB3A8', '#239DE9', '#7650F5'], title: b('Платформы', 'Platforms'),
    line: b('Общая основа: данные, модели и конструктор приложений.', 'The shared base: data, models and an app builder.'),
    about: b('Платформа — основа, на которой работают ассистенты, эксперты и агенты: данные, модели внутри периметра и инструменты для новых приложений.', 'A platform is the base that assistants, experts and agents run on: data, models inside the perimeter and tools for new apps.'),
    items: [
      { name: n('SDR Smart Data Rail'), wip: true, text: b('Операционная обстановка на железнодорожной сети.', 'Live operations picture of the rail network.'), points: [
        b('Карта сети: поезда, вагоны, локомотивы и контейнеры.', 'Network map: trains, wagons, locomotives and containers.'),
        b('Три режима: текущее состояние, история и прогноз.', 'Three modes: current state, history and forecast.'),
        b('Ежедневная сводка: показатели за сутки и изменения.', 'Daily digest: the day’s indicators and what changed.')] },
      { name: n('KTZ Apps'), wip: true, text: b('Конструктор внутренних рабочих приложений.', 'Builder for internal work apps.'), points: [
        b('Сотрудник описывает процесс своими словами.', 'An employee describes the process in plain words.'),
        b('На выходе рабочее приложение: журнал инструктажей, заявки на ремонт.', 'The result is a working app: a briefing log, repair requests.'),
        b('Каталог: коллеги копируют и дорабатывают приложения.', 'Catalogue: colleagues copy and extend each other’s apps.')] },
      { name: n('IT Hub'), wip: true, text: b('Рабочее пространство ИТ-проекта.', 'Workspace for an IT project.'), points: [
        b('Единое хранилище документов и материалов проекта.', 'One store for project documents and materials.'),
        b('Модели процессов, создание и проверка ТЗ.', 'Process models, drafting and checking specifications.'),
        b('Расчёт бюджета проекта.', 'Project budget estimation.')] },
      { name: b('ОКО', 'OKO'), wip: true, text: b('Архитектурный портал и цифровая модель компании.', 'Architecture portal and a digital model of the company.'), points: [
        b('Связи между системами, сущностями и доменами.', 'Links between systems, entities and domains.'),
        b('Дорожная карта: этапы проектов, сроки и риски.', 'Roadmap: project stages, timelines and risks.'),
        b('Вопрос к модели: что затронет замена системы.', 'Ask the model what a system replacement would affect.')] },
      { name: n('EDI tracker'), wip: true, text: b('Проверка электронных накладных и поездных ведомостей.', 'Checks electronic waybills and train documents.'), points: [
        b('Поиск подтверждений по вагону, накладной или станции.', 'Finds confirmations by wagon, waybill or station.')] },
      { name: n('Bolzhau'), wip: true, text: b('Инструменты для казахского языка.', 'Tools for the Kazakh language.'), points: [
        b('Продолжение введённой фразы.', 'Completes a phrase as you type.'),
        b('Распознавание речи и текста на изображениях.', 'Recognises speech and text in images.'),
        b('Перевод текста и документов, основа сервиса Тілмаш.', 'Text and document translation, the base of the Тілмаш service.')] }
    ]
  }
];
