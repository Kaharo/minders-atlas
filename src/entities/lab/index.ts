import type { Bilingual } from '@/shared/i18n';

/**
 * Работы на minderslab.com. kind разделяет то, что сделала студия (studio),
 * и профессиональный опыт основателя у работодателя (founder): такие работы не выдаются за проекты студии.
 * Без названий заказчиков, схем инфраструктуры и показателей использования.
 */
export type WorkKind = 'studio' | 'founder' | 'product';
export interface Work {
  id: string; kind: WorkKind; title: Bilingual;
  /** Одна строка: что это и зачем. Показывается крупно, остальное — в «Подробнее». */
  summary: Bilingual;
  task: Bilingual; built: Bilingual; role: Bilingual; stage: Bilingual;
  link?: { to: string; label: Bilingual; external?: boolean };
  file?: string;
}
const b = (ru: string, en: string): Bilingual => ({ ru, en });

export const WORK: Work[] = [
  {
    id: 'ai-literacy', kind: 'studio', title: b('AI Literacy & Leadership', 'AI Literacy & Leadership'),
    summary: b('Восемь занятий один на один: руководитель разбирается в ИИ и уходит со своим планом внедрения.', 'Eight one-to-one sessions: a leader learns AI and leaves with a rollout plan of their own.'),
    task: b('Руководителям нужен общий язык с технической командой и план внедрения, за который они отвечают.', 'Leaders need a shared language with their technical teams and an AI plan they own.'),
    built: b('Индивидуальная программа из 8 занятий по 90 минут: Understand, Build, Lead. Для первого занятия готовы презентация, сценарий преподавателя, библиотека демонстраций и учебный кейс на синтетических данных.', 'A one-to-one programme of eight 90-minute sessions: Understand, Build, Lead. Session 01 has slides, an instructor guide, a demo library and a teaching case on synthetic data.'),
    role: b('minders lab: методика, материалы, проведение.', 'minders lab: curriculum, materials, delivery.'),
    stage: b('Занятие 01 готово, 02–08 в разработке.', 'Session 01 ready; sessions 02–08 in development.'),
    link: { to: '/learning/ai-literacy', label: b('Программа', 'Programme') },
    file: 'programme'
  },
  {
    id: 'atlas', kind: 'studio', title: b('minders atlas — инженерный атлас', 'minders atlas — an engineering atlas of AI'),
    summary: b('Интерактивная карта ИИ-систем: термины, инциденты, рейтинги моделей и ежедневный Пульс.', 'An interactive map of AI systems: terms, incidents, model rankings and a daily Pulse.'),
    task: b('Инженерам и руководителям не хватает общей карты того, как устроены ИИ-системы.', 'Engineers and leaders lack a shared map of how AI systems are put together.'),
    built: b('Интерактивная карта: 358 терминов, исследования, инциденты и рейтинги моделей на одной схеме слоёв, учебный режим «запрос → шаги» и ежедневный Пульс отрасли.', 'An interactive map: 358 terms, research, incidents and model rankings placed on one layered diagram, a "request → steps" teaching mode and a daily industry Pulse.'),
    role: b('minders lab: продукт, данные, разработка.', 'minders lab: product, data, engineering.'),
    stage: b('Работает публично.', 'Live.'),
    link: { to: '/atlas/example', label: b('Открыть Atlas', 'Open the Atlas') }
  },
  {
    id: 'assistants', kind: 'founder', title: b('Корпоративные ассистенты и лёгкие рабочие приложения', 'Enterprise assistants & lightweight apps'),
    summary: b('Ассистенты под рабочие сценарии и конструктор, который превращает описание процесса в приложение.', 'Workflow assistants and a builder that turns a plain-language process into a working app.'),
    task: b('Сотрудники снова и снова делают одни и те же задачи с документами: письма, приказы, протоколы, переводы, проверка спецификаций.', 'Employees repeat the same document work again and again: letters, orders, minutes, translations, specification checks.'),
    built: b('Внутренние ассистенты под конкретные сценарии и конструктор лёгких приложений: сотрудник описывает процесс своими словами и получает рабочее приложение, которое коллеги могут скопировать и доработать.', 'Internal assistants for specific workflows, plus a builder for lightweight work apps: an employee describes a process in plain words and gets a working app that colleagues can copy and adapt.'),
    role: b('Қанат: направление продукта, архитектура, руководство разработкой.', 'Kanat: product direction, architecture, engineering lead.'),
    stage: b('Во внутреннем использовании. Масштаб не раскрывается.', 'In internal use. Scale not disclosed.')
  },
  {
    id: 'documents', kind: 'founder', title: b('Автоматизация документов', 'Document automation'),
    summary: b('Распознавание, проверка документов и многоязычные договоры в одной цепочке.', 'OCR, document validation and multilingual contracts in one pipeline.'),
    task: b('Сканы, договоры на нескольких языках и проверки документов отнимают много ручной работы.', 'Scanned papers, contracts in several languages and document checks take a lot of manual work.'),
    built: b('Цепочка распознавания (OCR), проверки документов и многоязычной работы с договорами.', 'A pipeline for OCR, document validation and multilingual contract workflows.'),
    role: b('Қанат: руководство направлением и разработкой.', 'Kanat: leads the workstream and its engineering.'),
    stage: b('В работе. Масштаб не раскрывается.', 'In progress. Scale not disclosed.')
  },
  {
    id: 'routing', kind: 'founder', title: b('Адаптивная маршрутизация локальных моделей', 'Adaptive routing for locally hosted models'),
    summary: b('Простые запросы идут на быструю модель, сложные на сильную. Данные не покидают периметр.', 'Simple requests go to a fast model, hard ones to a strong one. Data stays inside the perimeter.'),
    task: b('Одна модель на все запросы либо слишком медленная и дорогая, либо недостаточно сильная, а данные нельзя выносить за периметр компании.', 'One model for every request is either too slow and costly or not strong enough, and data cannot leave the company perimeter.'),
    built: b('Слой, который выбирает модель по сложности запроса: простые задачи уходят на быструю модель, сложные на сильную. Компромисс между качеством, задержкой и стоимостью задаётся явно.', 'A layer that picks a model by request complexity: simple tasks go to a fast model, hard ones to a strong one. The trade-off between quality, latency and cost is set explicitly.'),
    role: b('Қанат: архитектура и реализация.', 'Kanat: architecture and implementation.'),
    stage: b('Во внутреннем использовании.', 'In internal use.')
  }
];

export const KIND_LABEL: Record<WorkKind, Bilingual> = {
  studio: b('работа minders lab', 'minders lab work'),
  founder: b('опыт основателя у работодателя', "founder's prior experience"),
  product: b('независимый продукт в разработке', 'independent product in development')
};

/** Материалы для просмотра и скачивания. status: draft — черновик на согласовании, в публичный релиз только после одобрения. */
export interface Resource { id: string; title: Bilingual; text: Bilingual; lang: string; file: string; size: string; version: string; status: 'approved' | 'draft' }
export const RESOURCES: Resource[] = [
  { id: 'studio', title: b('minders lab — обзор студии', 'minders lab — Studio Overview'), text: b('Пять страниц: кто мы, какие задачи берём, как строим и проверяем системы, пример работы, команда и контакт.', 'Five pages: who we are, the work we take on, how we build and evaluate systems, an example, team and contact.'), lang: 'EN', file: '/files/minders-lab-studio-overview.pdf', size: '259 KB', version: 'v0.1 · 08.12.2026', status: 'draft' },
  { id: 'programme', title: b('AI Literacy & Leadership — программа', 'AI Literacy & Leadership — Programme'), text: b('Формат, 8 занятий по блокам Understand, Build, Lead и результат каждого занятия.', 'Format, the eight sessions across Understand, Build and Lead, and the outcome of each session.'), lang: 'RU · EN', file: '/files/ai-literacy-leadership-programme.pdf', size: '89 KB', version: 'v0.1 · 08.12.2026', status: 'draft' }
];
