# Assignment 1: EquipLend defence questions

## Задание 1: Вопросы для защиты EquipLend

Bilingual defence question bank for **Assignment 1: Software Requirements (EquipLend)** — Software Architecture, Astana IT University, 2026–2027.

The same 40 cards power the interactive machine in `index.html`. Every card shows the English and Russian question, both hints and the model answer in both languages.

> **Source: Assignment 1: Software Requirements — case, Figure 1, interview T1–T22 and Tasks 1–7.**  
> **Источник: Assignment 1: Software Requirements — кейс, рис. 1, интервью T1–T22 и задания 1–7.**

> 40 questions. Q31–Q40 are hypothetical changes. Model answers guide assessment; justified alternatives are acceptable.  
> 40 вопросов. Q31–Q40 — гипотетические изменения. Примеры ответов служат ориентиром; обоснованные альтернативы допустимы.

> **Use note.** This is rehearsal and classroom material. The official defence permits only the submitted PDF unless the instructor directs otherwise. The model answers are the bank's guidance, not the marking scheme — justified alternatives are acceptable.

## Topic groups / Тематические группы

| Code | English | Русский | Cards |
| --- | --- | --- | --- |
| `SCO` | Scope & stakeholders | Границы и стейкхолдеры | 5 |
| `FR` | Functional requirements | Функциональные требования | 10 |
| `NFR` | Non-functional requirements | Нефункциональные требования | 7 |
| `RSK` | Risks & conflicts | Риски и противоречия | 4 |
| `SMT` | SMART & SRS quality | SMART и качество SRS | 4 |
| `CHG` | Change request | Запрос на изменение | 10 |

---

# Questions / Вопросы

## Scope & stakeholders / Границы и стейкхолдеры (`SCO`)

*Cards: Q01, Q02, Q03, Q04, Q05*

### Q01 — Scope & stakeholders / Границы и стейкхолдеры

**Source / Основа:** EN: §2; Fig. 1 · RU: §2; Рис. 1

**Question (EN)**

The university library asks to join EquipLend in release 1. Would you include its equipment? Why?

**Вопрос (RU)**

Библиотека университета просит подключиться к EquipLend в первом релизе. Включите ли вы её оборудование? Почему?

**Hints / Подсказки**

1. **EN:** Check the release boundary.
   **RU:** Проверьте границы первого релиза.
2. **EN:** Distinguish a new request from an approved change.
   **RU:** Отличите новый запрос от согласованного изменения.

**Model answer (EN)**

No. Release 1 covers engineering laboratories only. Record the library request as out of scope or a future-release proposal; assess and approve it before changing the SRS.

**Пример ответа (RU)**

Нет. Первый релиз охватывает только инженерные лаборатории. Зафиксировать запрос как выходящий за рамки релиза или предложение на будущее. Изменять SRS только после оценки и согласования.

### Q02 — Scope & stakeholders / Границы и стейкхолдеры

**Source / Основа:** T4, T22 · **Turns:** T4, T22

**Question (EN)**

Lab assistants were mentioned but not interviewed. What requirement risk does this create, and how would you reduce it?

**Вопрос (RU)**

Лаборанты упомянуты, но их не опрашивали. Какой риск для требований это создаёт и как его снизить?

**Hints / Подсказки**

1. **EN:** They perform everyday operations.
   **RU:** Они выполняют ежедневные операции.
2. **EN:** Ask how they issue and return equipment.
   **RU:** Уточните, как они выдают и принимают оборудование.

**Model answer (EN)**

Their actual workflow and usability needs may be missed. Interview or observe assistants, validate issue/return steps and usability criteria, and link the risk to those requirements.

**Пример ответа (RU)**

Можно упустить их рабочий процесс и требования к удобству. Провести интервью или наблюдение, проверить шаги выдачи и возврата, критерии удобства и связать риск с требованиями.

### Q03 — Scope & stakeholders / Границы и стейкхолдеры

**Source / Основа:** T9 · **Turns:** T9

**Question (EN)**

The dean was not interviewed, but receives semester reports. What should you verify with the dean?

**Вопрос (RU)**

Декан не участвовал в интервью, но получает семестровые отчёты. Что необходимо с ним уточнить?

**Hints / Подсказки**

1. **EN:** Think about decisions made using reports.
   **RU:** Подумайте, для каких решений нужны отчёты.
2. **EN:** Define the meaning of each report indicator.
   **RU:** Определите смысл каждого показателя отчёта.

**Model answer (EN)**

Confirm reporting period, definitions of used/lost/damaged items, aggregation rules and format. Otherwise the department may deliver incorrect or unusable reports.

**Пример ответа (RU)**

Уточнить период, определения использованного, потерянного и повреждённого оборудования, правила агрегации и формат. Иначе отчёты могут быть некорректными или бесполезными.

### Q04 — Scope & stakeholders / Границы и стейкхолдеры

**Source / Основа:** T8, T16–T17 · **Turns:** T8, T16, T17

**Question (EN)**

A student wants easier borrowing, while the lab manager prioritizes safety. Whose interests shape the requirement and why?

**Вопрос (RU)**

Студент хочет упростить получение оборудования, а руководитель лаборатории ставит безопасность на первое место. Чьи интересы определяют требование и почему?

**Hints / Подсказки**

1. **EN:** Interest and influence are different.
   **RU:** Интерес и влияние — разные характеристики.
2. **EN:** Look for the stated restriction and approval authority.
   **RU:** Найдите явное ограничение и полномочия согласования.

**Model answer (EN)**

Both interests matter. Student convenience guides the workflow, but training restrictions must be enforced and weekend exceptions require head approval. Verify policy authority rather than assigning priority by popularity.

**Пример ответа (RU)**

Важны оба интереса. Удобство студента влияет на процесс, но ограничение по обучению обязательно, а исключения для выходных требуют одобрения руководителя департамента. Приоритет определяется политикой, а не популярностью.

### Q05 — Scope & stakeholders / Границы и стейкхолдеры

**Source / Основа:** EN: Fig. 1; T12, T18 · RU: Рис. 1; T12, T18 · **Turns:** T12, T18

**Question (EN)**

The context diagram shows nightly accounting export, but the interview does not describe it. Can you treat its details as confirmed requirements?

**Вопрос (RU)**

На контекстной диаграмме указан ночной экспорт в бухгалтерскую систему, но в интервью он не описан. Можно ли считать его детали подтверждёнными требованиями?

**Hints / Подсказки**

1. **EN:** Separate context from interview evidence.
   **RU:** Разделите контекст и подтверждение из интервью.
2. **EN:** Identify missing interface details and owner.
   **RU:** Определите недостающие детали интерфейса и ответственного.

**Model answer (EN)**

No. The diagram identifies an external dependency, not a complete specification. Validate data, format, schedule and failure handling with the accounting owner; record any proposed details as assumptions/open questions.

**Пример ответа (RU)**

Нет. Диаграмма показывает внешнюю зависимость, но не полную спецификацию. Уточнить данные, формат, расписание и обработку сбоев у владельца системы. Предложенные детали записать как допущения или открытые вопросы.

## Functional requirements / Функциональные требования (`FR`)

*Cards: Q06, Q07, Q08, Q09, Q10, Q11, Q12, Q13, Q14, Q15*

### Q06 — Functional requirements / Функциональные требования

**Source / Основа:** T6–T7 · **Turns:** T6, T7

**Question (EN)**

Write one functional requirement for checking whether equipment is free before visiting the lab.

**Вопрос (RU)**

Сформулируйте одно функциональное требование для проверки доступности оборудования до посещения лаборатории.

**Hints / Подсказки**

1. **EN:** Begin with “The system shall”.
   **RU:** Начните по шаблону «The system shall».
2. **EN:** Name the item, date and time slot.
   **RU:** Укажите оборудование, дату и интервал времени.

**Model answer (EN)**

The system shall display whether a selected item is available for a requested time slot. Source: T6–T7. Acceptance: a slot with an active conflicting booking is shown as unavailable.

**Пример ответа (RU)**

Система должна отображать доступность выбранного оборудования на запрошенный интервал времени. Источник: T6–T7. Приёмка: интервал с действующим пересекающимся бронированием отмечается как недоступный.

### Q07 — Functional requirements / Функциональные требования

**Source / Основа:** T6 · **Turns:** T6

**Question (EN)**

Two students try to reserve the same soldering station for overlapping times. What must the requirement and acceptance test cover?

**Вопрос (RU)**

Два студента одновременно бронируют одну паяльную станцию на пересекающееся время. Что должны покрывать требование и критерий приёмки?

**Hints / Подсказки**

1. **EN:** One physical item cannot serve both reservations.
   **RU:** Один физический предмет не может быть в двух бронях одновременно.
2. **EN:** Test simultaneous attempts, not only sequential ones.
   **RU:** Проверьте одновременные, а не только последовательные запросы.

**Model answer (EN)**

Propose prevention of overlapping confirmed bookings per item as an inferred rule to validate. Test two competing requests: at most one is confirmed; the other receives a clear refusal.

**Пример ответа (RU)**

Предложить запрет пересекающихся подтверждённых броней одного предмета как вывод, требующий согласования. При двух конкурирующих запросах подтвердить не более одного, другому выдать понятный отказ.

### Q08 — Functional requirements / Функциональные требования

**Source / Основа:** T8 · **Turns:** T8

**Question (EN)**

A trained student wants an oscilloscope, but no training record exists in the system. What should your requirement say?

**Вопрос (RU)**

Обученный студент хочет получить осциллограф, но в системе нет записи об обучении. Что должно предусматривать требование?

**Hints / Подсказки**

1. **EN:** Safety is an explicit constraint.
   **RU:** Безопасность — явное ограничение.
2. **EN:** Missing evidence is not proof of training.
   **RU:** Отсутствие записи не подтверждает обучение.

**Model answer (EN)**

Require verification of training before lending. If verification is missing, do not authorize the loan until an authorized stakeholder confirms it. Ask who maintains training records and how they are verified.

**Пример ответа (RU)**

Требовать подтверждения обучения до выдачи. Если подтверждения нет, не разрешать выдачу до проверки уполномоченным лицом. Уточнить, кто ведёт записи об обучении и как они проверяются.

### Q09 — Functional requirements / Функциональные требования

**Source / Основа:** T2, T5 · **Turns:** T2, T5

**Question (EN)**

Why is recording a return just as important as recording a loan? Give an acceptance criterion.

**Вопрос (RU)**

Почему регистрация возврата так же важна, как регистрация выдачи? Приведите критерий приёмки.

**Hints / Подсказки**

1. **EN:** Look at the inaccurate paper logbook.
   **RU:** Учтите ошибки бумажного журнала.
2. **EN:** Think about inventory and item condition.
   **RU:** Подумайте о состоянии и учёте оборудования.

**Model answer (EN)**

A return closes the correct active loan and updates item status; it may record condition if agreed. Test: after a valid return, the loan is closed and the item is not marked as borrowed. Do not assume damaged items become available.

**Пример ответа (RU)**

Возврат закрывает правильную активную выдачу и обновляет статус оборудования; при согласовании фиксируется состояние. Тест: после возврата выдача закрыта, предмет не числится выданным. Повреждённый предмет не обязательно доступен.

### Q10 — Functional requirements / Функциональные требования

**Source / Основа:** T16–T17 · **Turns:** T16, T17

**Question (EN)**

A student requests a Saturday loan. Under the original interview, when can the system allow it?

**Вопрос (RU)**

Студент запрашивает выдачу оборудования в субботу. Когда система может разрешить это по исходному интервью?

**Hints / Подсказки**

1. **EN:** Find the normal weekday rule.
   **RU:** Найдите обычное правило будних дней.
2. **EN:** Who may approve an exception?
   **RU:** Кто может одобрить исключение?

**Model answer (EN)**

Only with department head approval. The normal rule is weekdays from 09:00 to 18:00. Confirm whether the hours constrain pickup, return, or the entire loan and how approvals are recorded.

**Пример ответа (RU)**

Только с одобрения руководителя департамента. Обычное правило: будние дни с 09:00 до 18:00. Уточнить, относятся ли часы к выдаче, возврату или всему сроку займа, а также способ регистрации одобрения.

### Q11 — Functional requirements / Функциональные требования

**Source / Основа:** T12–T14 · **Turns:** T12, T13, T14

**Question (EN)**

A student returns a damaged probe. Can the system automatically create a payable charge just because it is broken?

**Вопрос (RU)**

Студент возвращает повреждённый щуп. Может ли система автоматически начислить плату только из-за поломки?

**Hints / Подсказки**

1. **EN:** Damage does not always imply responsibility.
   **RU:** Повреждение не всегда означает ответственность.
2. **EN:** Who decides whether a charge applies?
   **RU:** Кто решает, следует ли начислять плату?

**Model answer (EN)**

No. The lab manager decides whether a charge applies, considering normal wear and manufacturer faults. Record the decision; only a confirmed charge should proceed to payment. Clarify the amount and dispute process.

**Пример ответа (RU)**

Нет. Руководитель лаборатории определяет, нужна ли плата, учитывая износ и заводской дефект. Зафиксировать решение и отправлять к оплате только подтверждённую сумму. Уточнить размер платежа и порядок оспаривания.

### Q12 — Functional requirements / Функциональные требования

**Source / Основа:** EN: T12; Fig. 1 · RU: T12; Рис. 1 · **Turns:** T12

**Question (EN)**

The payment gateway times out after a student pays. How should you specify the payment outcome?

**Вопрос (RU)**

Платёжный шлюз не ответил после оплаты студентом. Как следует описать результат платежа в требованиях?

**Hints / Подсказки**

1. **EN:** A timeout is not proof of failed payment.
   **RU:** Тайм-аут не доказывает отказ платежа.
2. **EN:** Avoid collecting the same charge twice.
   **RU:** Не допустите повторного списания.

**Model answer (EN)**

Propose pending status until gateway confirmation or reconciliation, then mark paid once. Test duplicate callbacks/retries without duplicate settlement. Confirm status and reconciliation rules with Finance and the gateway owner.

**Пример ответа (RU)**

Предложить статус ожидания до подтверждения шлюза или сверки, затем однократно отметить оплату. Проверить повторные уведомления и попытки без двойного списания. Согласовать статусы и сверку с финансами и владельцем шлюза.

### Q13 — Functional requirements / Функциональные требования

**Source / Основа:** T20–T21 · **Turns:** T20, T21

**Question (EN)**

A student opens borrowing history. What information should be visible, and what should be hidden?

**Вопрос (RU)**

Студент открывает историю выдач. Какая информация должна быть видна, а какая скрыта?

**Hints / Подсказки**

1. **EN:** Compare own history with others' data.
   **RU:** Сопоставьте свою историю и данные других студентов.
2. **EN:** Test access through another student's record ID.
   **RU:** Проверьте доступ по идентификатору записи другого студента.

**Model answer (EN)**

Students can view their own borrowing history but must not see other students' names. Require authorization for history access; test that another student's protected record cannot be retrieved, even by a direct request.

**Пример ответа (RU)**

Студент видит свою историю выдач, но не имена других студентов. Требовать проверку прав доступа к истории; проверить, что защищённая запись другого студента недоступна даже по прямому запросу.

### Q14 — Functional requirements / Функциональные требования

**Source / Основа:** T9 · **Turns:** T9

**Question (EN)**

The same multimeter is borrowed five times in one semester. Should the report count one item or five uses?

**Вопрос (RU)**

Один мультиметр выдавали пять раз за семестр. В отчёте считать один предмет или пять использований?

**Hints / Подсказки**

1. **EN:** Identify the ambiguous business term.
   **RU:** Определите неоднозначный бизнес-термин.
2. **EN:** Different metrics can lead to different answers.
   **RU:** Разные показатели дают разные значения.

**Model answer (EN)**

T9 does not define the metric. One distinct item was used and five loan events occurred. Ask the department head/dean which indicator(s) are required; specify counting and test data after confirmation.

**Пример ответа (RU)**

В T9 не определён показатель. Использован один уникальный предмет и было пять выдач. Уточнить у руководителя департамента или декана, какой показатель нужен, затем описать правила подсчёта и тестовые данные.

### Q15 — Functional requirements / Функциональные требования

**Source / Основа:** T6–T8, T12, T20 · **Turns:** T6, T7, T8, T12, T20

**Question (EN)**

You can deliver only three functions first. Which would you prioritize and how would you justify your MoSCoW choices?

**Вопрос (RU)**

Сначала можно реализовать только три функции. Какие выберете и как обоснуете приоритеты MoSCoW?

**Hints / Подсказки**

1. **EN:** Start with the core loan workflow and safety.
   **RU:** Начните с основного процесса выдачи и безопасности.
2. **EN:** Explain what can wait without breaching constraints.
   **RU:** Объясните, что можно отложить без нарушения ограничений.

**Model answer (EN)**

A defensible choice: availability/booking, verified training before issue, and loan/return tracking. Explain their links to T2, T6 and T8. Payment remains required by T12 for release 1 unless scope is renegotiated; sequencing is not a silent downgrade.

**Пример ответа (RU)**

Обоснованный выбор: доступность и бронирование, проверка обучения до выдачи, учёт выдач и возвратов. Связать с T2, T6 и T8. Оплата по T12 остаётся требованием релиза, если объём не пересогласован. Очерёдность не меняет приоритет автоматически.

## Non-functional requirements / Нефункциональные требования (`NFR`)

*Cards: Q16, Q17, Q18, Q19, Q20, Q21, Q22*

### Q16 — Non-functional requirements / Нефункциональные требования

**Source / Основа:** T10–T11 · **Turns:** T10, T11

**Question (EN)**

“Respond instantly” is not testable. Rewrite it as a measurable performance requirement.

**Вопрос (RU)**

«Отвечать мгновенно» нельзя проверить. Перепишите это как измеримое требование производительности.

**Hints / Подсказки**

1. **EN:** Specify operation, load and time.
   **RU:** Укажите операцию, нагрузку и время.
2. **EN:** Define what percentage of requests must meet the target.
   **RU:** Укажите долю запросов, которые должны уложиться в цель.

**Model answer (EN)**

Example assumption: at 50 concurrent users, at least 95% of availability requests shall complete within 2 seconds. Confirm both load and threshold with the head; test at the agreed peak load.

**Пример ответа (RU)**

Пример допущения: при 50 одновременных пользователях не менее 95% запросов доступности должны завершаться за 2 секунды. Согласовать нагрузку и порог с руководителем, протестировать при пиковой нагрузке.

### Q17 — Non-functional requirements / Нефункциональные требования

**Source / Основа:** T11 · **Turns:** T11

**Question (EN)**

The lab manager says the system must not fail during exams. Turn that request into one measurable reliability requirement.

**Вопрос (RU)**

Руководитель лаборатории говорит, что система не должна отказывать на экзаменах. Преобразуйте это в одно измеримое требование надёжности.

**Hints / Подсказки**

1. **EN:** Define a time window.
   **RU:** Определите период измерения.
2. **EN:** Choose an availability metric and threshold.
   **RU:** Выберите метрику доступности и порог.

**Model answer (EN)**

Example assumption: the loan and return functions shall be available at least 99.9% of agreed exam-period operating hours. Confirm exam dates, downtime definition and goal with the manager.

**Пример ответа (RU)**

Пример допущения: функции выдачи и возврата должны быть доступны не менее 99,9% согласованных рабочих часов экзаменационного периода. Уточнить даты, определение простоя и цель с руководителем лаборатории.

### Q18 — Non-functional requirements / Нефункциональные требования

**Source / Основа:** T22 · **Turns:** T22

**Question (EN)**

How would you test whether EquipLend is simple enough for non-technical lab assistants?

**Вопрос (RU)**

Как проверить, достаточно ли EquipLend прост для лаборантов без технической подготовки?

**Hints / Подсказки**

1. **EN:** Choose a real task.
   **RU:** Выберите реальную рабочую задачу.
2. **EN:** Measure task completion with representative users.
   **RU:** Измерьте выполнение задачи реальными пользователями.

**Model answer (EN)**

Example assumption: after a 10-minute introduction, both assistants complete a standard loan in under 60 seconds without help or errors in a usability test. Validate the target with them.

**Пример ответа (RU)**

Пример допущения: после 10-минутного ознакомления оба лаборанта оформляют стандартную выдачу менее чем за 60 секунд без помощи и ошибок в тесте удобства. Согласовать критерий с ними.

### Q19 — Non-functional requirements / Нефункциональные требования

**Source / Основа:** T7 · **Turns:** T7

**Question (EN)**

The student says EquipLend must work on a phone. Does this require a native mobile app? Specify a measurable requirement instead.

**Вопрос (RU)**

Студент хочет, чтобы EquipLend работал на телефоне. Обязательно ли нужно нативное приложение? Вместо этого предложите измеримое требование.

**Hints / Подсказки**

1. **EN:** Separate user need from technical solution.
   **RU:** Разделите потребность пользователя и техническое решение.
2. **EN:** Name representative devices and tasks.
   **RU:** Укажите типовые устройства и задачи.

**Model answer (EN)**

No. A mobile-friendly web interface may satisfy the need. Example assumption: availability and booking are usable at 360px screen width without horizontal scrolling on an agreed browser/device set. Validate the supported set.

**Пример ответа (RU)**

Нет. Потребность может удовлетворить адаптивный веб-интерфейс. Пример допущения: проверка доступности и бронирование работают при ширине 360 px без горизонтальной прокрутки в согласованных браузерах и устройствах. Уточнить их перечень.

### Q20 — Non-functional requirements / Нефункциональные требования

**Source / Основа:** T15 · **Turns:** T15

**Question (EN)**

The head says student data must be deleted after five years. What is missing before you can test the deletion requirement?

**Вопрос (RU)**

Руководитель департамента требует удалять данные студентов через пять лет. Что нужно уточнить, чтобы проверить это требование?

**Hints / Подсказки**

1. **EN:** Five years from which event?
   **RU:** С какого события отсчитываются пять лет?
2. **EN:** Consider copies and reports.
   **RU:** Учтите резервные копии и отчёты.

**Model answer (EN)**

Clarify retention start, covered data, backup treatment and any permitted anonymized aggregates. Then test deletion at the agreed expiry boundary, including verification that identifiable data is no longer accessible.

**Пример ответа (RU)**

Уточнить начало срока хранения, состав данных, обработку резервных копий и допустимость обезличенных агрегатов. Затем проверить удаление по согласованной границе срока и недоступность персональных данных.

### Q21 — Non-functional requirements / Нефункциональные требования

**Source / Основа:** T21 · **Turns:** T21

**Question (EN)**

A developer hides other students' names in the interface but leaves them in an accessible response. Does this meet the privacy requirement?

**Вопрос (RU)**

Разработчик скрыл чужие имена в интерфейсе, но оставил их в доступном ответе системы. Выполнено ли требование конфиденциальности?

**Hints / Подсказки**

1. **EN:** Visibility is not only on-screen.
   **RU:** Видимость не ограничивается экраном.
2. **EN:** Check access at the data boundary.
   **RU:** Проверьте доступ на границе выдачи данных.

**Model answer (EN)**

No. Unauthorized students must not receive other students' names. Test every relevant student-facing interface with an unauthorized account and confirm zero disclosures of protected names.

**Пример ответа (RU)**

Нет. Неавторизованный студент не должен получать чужие имена. Проверить все соответствующие интерфейсы под учётной записью без прав и подтвердить отсутствие раскрытия защищённых имён.

### Q22 — Non-functional requirements / Нефункциональные требования

**Source / Основа:** EN: T12; Fig. 1 · RU: T12; Рис. 1 · **Turns:** T12

**Question (EN)**

How can you make the existing tuition gateway integration measurable without choosing a specific technology?

**Вопрос (RU)**

Как сделать интеграцию с действующим платёжным шлюзом измеримой, не выбирая конкретную технологию?

**Hints / Подсказки**

1. **EN:** Use compatibility and observable outcomes.
   **RU:** Используйте совместимость и наблюдаемые результаты.
2. **EN:** Consider agreed test cases and confirmations.
   **RU:** Учтите согласованные тестовые случаи и подтверждения.

**Model answer (EN)**

Example: EquipLend shall pass 100% of the agreed gateway interface acceptance cases (successful payment, declined payment, timeout and repeated confirmation). Confirm the contract and cases with Finance; do not mandate an unverified technology.

**Пример ответа (RU)**

Пример: EquipLend должен пройти 100% согласованных приёмочных тестов интерфейса шлюза (успех, отказ, тайм-аут и повторное подтверждение). Согласовать контракт и тесты с финансами, не навязывая непроверенную технологию.

## Risks & conflicts / Риски и противоречия (`RSK`)

*Cards: Q23, Q24, Q25, Q26*

### Q23 — Risks & conflicts / Риски и противоречия

**Source / Основа:** T19 · **Turns:** T19

**Question (EN)**

Some item ID stickers have fallen off. What requirement risk arises, and what mitigation would you document?

**Вопрос (RU)**

Некоторые наклейки с ID оборудования отклеились. Какой риск для требований возникает и какую меру снижения запишите?

**Hints / Подсказки**

1. **EN:** Think about uniquely identifying a physical item.
   **RU:** Подумайте об уникальной идентификации предмета.
2. **EN:** Separate data validation from hardware assumptions.
   **RU:** Отделите проверку данных от предположений об оборудовании.

**Model answer (EN)**

Ambiguous IDs may lead to wrong loans, returns or reports. Example rating: high likelihood and high impact, justified by known missing stickers. Reconcile the inventory, assign verified unique IDs and link to inventory/loan requirements.

**Пример ответа (RU)**

Неоднозначные ID могут привести к ошибочным выдачам, возвратам и отчётам. Пример оценки: высокая вероятность и высокий ущерб из-за известных пропусков. Сверить инвентарь, присвоить проверенные уникальные ID и связать с требованиями учёта и выдачи.

### Q24 — Risks & conflicts / Риски и противоречия

**Source / Основа:** T18 · **Turns:** T18

**Question (EN)**

Finance suggests notices after 24 or 48 overdue hours. May you choose 24 hours as a confirmed requirement?

**Вопрос (RU)**

Финансовый офис предлагает уведомления через 24 или 48 часов просрочки. Можно ли зафиксировать 24 часа как подтверждённое требование?

**Hints / Подсказки**

1. **EN:** There is no final decision.
   **RU:** Окончательного решения нет.
2. **EN:** Write an exact confirmation question.
   **RU:** Сформулируйте точный вопрос для подтверждения.

**Model answer (EN)**

No. Record the trigger as unresolved or 24 hours as a clearly labeled assumption. Ask Finance: “Should the first overdue notice be sent 24 or 48 hours after the due time, and may it be repeated?”

**Пример ответа (RU)**

Нет. Зафиксировать порог как нерешённый либо 24 часа как явное допущение. Спросить финансы: «Первое уведомление отправлять через 24 или 48 часов после срока возврата, и нужно ли его повторять?»

### Q25 — Risks & conflicts / Риски и противоречия

**Source / Основа:** T12–T14 · **Turns:** T12, T13, T14

**Question (EN)**

Finance wants damage charges; the student disputes normal wear. How would you document the conflict and resolve it provisionally?

**Вопрос (RU)**

Финансы требуют плату за повреждение, а студент возражает против платы за обычный износ. Как зафиксировать конфликт и предложить решение?

**Hints / Подсказки**

1. **EN:** Identify who decides whether damage is chargeable.
   **RU:** Выясните, кто решает вопрос о начислении платы.
2. **EN:** Keep unresolved criteria open.
   **RU:** Оставьте несогласованные критерии открытыми.

**Model answer (EN)**

Record T12–T14. Propose manager review before charging, with a recorded reason. Ask: “Which criteria distinguish normal wear, manufacturing defects and borrower-caused damage, and who approves disputed charges?”

**Пример ответа (RU)**

Зафиксировать T12–T14. Предложить проверку руководителем лаборатории до начисления с указанием причины. Спросить: «Как различать обычный износ, заводской дефект и вину заёмщика, кто утверждает спорные начисления?»

### Q26 — Risks & conflicts / Риски и противоречия

**Source / Основа:** T8 · **Turns:** T8

**Question (EN)**

No stakeholder explains where training records come from. How would you classify and mitigate this risk?

**Вопрос (RU)**

Никто из стейкхолдеров не объяснил, откуда берутся записи об обучении. Как классифицировать и снизить этот риск?

**Hints / Подсказки**

1. **EN:** Identify the missing data owner.
   **RU:** Определите отсутствующего владельца данных.
2. **EN:** Consider an unsafe false approval and a false refusal.
   **RU:** Учтите опасное ошибочное разрешение и ошибочный отказ.

**Model answer (EN)**

A data/elicitation risk: missing or stale training evidence can authorize unsafe loans or reject qualified students. Confirm the authoritative source, owner, validity and update process; link the risk to the training-check requirement.

**Пример ответа (RU)**

Риск данных и выявления требований: отсутствующие или устаревшие записи могут привести к опасной выдаче или отказу обученному студенту. Уточнить источник, владельца, актуальность и процесс обновления; связать риск с проверкой обучения.

## SMART & SRS quality / SMART и качество SRS (`SMT`)

*Cards: Q27, Q28, Q29, Q30*

### Q27 — SMART & SRS quality / SMART и качество SRS

**Source / Основа:** T6, T12 · **Turns:** T6, T12

**Question (EN)**

A requirement says, “The system shall manage bookings and payments quickly.” Which SMART criteria fail and how would you correct it?

**Вопрос (RU)**

Требование гласит: «Система должна быстро управлять бронированием и оплатой». Какие критерии SMART нарушены и как исправить?

**Hints / Подсказки**

1. **EN:** Look for multiple unrelated capabilities.
   **RU:** Найдите несколько разных функций в одной фразе.
2. **EN:** “Quickly” has no threshold.
   **RU:** У слова «быстро» нет порога.

**Model answer (EN)**

Specific, measurable and testable fail: actions and “quickly” are vague; feasibility needs validation. Split booking and payment into atomic FRs; add separate measurable NFRs where needed, with traceability and acceptance tests.

**Пример ответа (RU)**

Нарушены конкретность, измеримость и проверяемость: действия и «быстро» неопределённы; достижимость требует проверки. Разделить бронирование и оплату на отдельные FR, а скорость оформить измеримыми NFR с источниками и тестами.

### Q28 — SMART & SRS quality / SMART и качество SRS

**Source / Основа:** T10–T11 · **Turns:** T10, T11

**Question (EN)**

A student sets a 0.01-second response time for every request under unlimited load. Is a numeric target enough to pass SMART?

**Вопрос (RU)**

Студент установил время ответа 0,01 секунды для каждого запроса при неограниченной нагрузке. Достаточно ли численного порога для SMART?

**Hints / Подсказки**

1. **EN:** Measurable is not the same as achievable.
   **RU:** Измеримость не равна достижимости.
2. **EN:** Check workload and first-release feasibility.
   **RU:** Проверьте нагрузку и реализуемость первого релиза.

**Model answer (EN)**

No. A number alone does not make it achievable or realistically testable. Bound workload and operation, select a feasible target, confirm it with stakeholders, and describe the correction in the SMART table.

**Пример ответа (RU)**

Нет. Само число не делает требование достижимым и реально проверяемым. Ограничить нагрузку и операцию, выбрать достижимый порог, согласовать его и описать исправление в таблице SMART.

### Q29 — SMART & SRS quality / SMART и качество SRS

**Source / Основа:** EN: Task 2, Task 4, Task 7 · RU: Задание 2, Задание 4, Задание 7

**Question (EN)**

Your risk register references FR-07, but the final SRS renamed it FR-12. What is wrong and how should you fix it?

**Вопрос (RU)**

В реестре рисков указано FR-07, но в финальной SRS оно переименовано в FR-12. Что неправильно и как исправить?

**Hints / Подсказки**

1. **EN:** Traceability requires stable IDs.
   **RU:** Трассируемость требует стабильных ID.
2. **EN:** Check every related artifact.
   **RU:** Проверьте все связанные артефакты.

**Model answer (EN)**

The risk link is broken or misleading. Keep requirement IDs stable across FR, risks, SMART checks and final SRS; if an ID must change, update all references and verify consistency before submission.

**Пример ответа (RU)**

Связь риска с требованием нарушена или вводит в заблуждение. Сохранять ID в таблицах FR, рисков, SMART и финальной SRS; если ID нужно изменить, обновить все ссылки и проверить согласованность.

### Q30 — SMART & SRS quality / SMART и качество SRS

**Source / Основа:** EN: Task 3, Task 6, Task 7 · RU: Задание 3, Задание 6, Задание 7

**Question (EN)**

Your SRS lists six NFRs, all about response time. Does it satisfy Assignment 1? What is missing?

**Вопрос (RU)**

В вашей SRS шесть NFR, и все касаются времени ответа. Выполнено ли задание 1? Чего не хватает?

**Hints / Подсказки**

1. **EN:** Count categories, not only requirements.
   **RU:** Посчитайте категории, а не только требования.
2. **EN:** Use real stakeholder concerns beyond speed.
   **RU:** Учтите другие потребности, кроме скорости.

**Model answer (EN)**

No. At least six NFRs across at least four ISO/IEC 25010:2023 categories are required, each with a measurable threshold. Add suitable security, reliability and usability requirements, validate assumptions and SMART-check every ID.

**Пример ответа (RU)**

Нет. Нужно не менее шести NFR минимум по четырём категориям ISO/IEC 25010:2023, с измеримым порогом в каждом. Добавить подходящие требования безопасности, надёжности и удобства, согласовать допущения и проверить все ID по SMART.

## Change request / Запрос на изменение (`CHG`)

*Cards: Q31, Q32, Q33, Q34, Q35, Q36, Q37, Q38, Q39, Q40*

### Q31 — Change request / Запрос на изменение

**Source / Основа:** EN: T16–T17 (change) · RU: T16–T17 (изменение) · **Turns:** T16, T17

**Question (EN)**

The head now permits weekend research loans with prior approval and a Monday 10:00 return deadline. What changes in the SRS?

**Вопрос (RU)**

Руководитель департамента теперь разрешает исследовательские займы на выходные с предварительным одобрением и возвратом до 10:00 понедельника. Что изменится в SRS?

**Hints / Подсказки**

1. **EN:** Update the loan policy and acceptance tests.
   **RU:** Обновите правила выдачи и тесты приёмки.
2. **EN:** Check safety, overdue notices and open questions.
   **RU:** Проверьте безопасность, уведомления и открытые вопросы.

**Model answer (EN)**

Revise weekend approval and due-time FRs; retain training checks. Test approved versus unapproved weekend requests and Monday deadlines. Add risks of unavailability/late return; clarify approver, research eligibility and notice trigger.

**Пример ответа (RU)**

Изменить FR согласования выходных и срока возврата; сохранить проверку обучения. Протестировать одобренные и неодобренные займы и срок понедельника. Добавить риски недоступности и просрочки; уточнить согласующего, критерии исследования и уведомления.

### Q32 — Change request / Запрос на изменение

**Source / Основа:** EN: T18 (change) · RU: T18 (изменение) · **Turns:** T18

**Question (EN)**

Finance confirms: send overdue notices after 24 hours and again after 72 hours if the item is still missing. What must change?

**Вопрос (RU)**

Финансы подтвердили: отправлять уведомление через 24 часа просрочки и повторять через 72 часа, если предмет не возвращён. Что необходимо изменить?

**Hints / Подсказки**

1. **EN:** Replace the undecided threshold.
   **RU:** Замените несогласованный порог.
2. **EN:** Handle a return between notifications.
   **RU:** Учтите возврат между уведомлениями.

**Model answer (EN)**

Update the notice FR and close the threshold open question; test both trigger times and suppression after return. Add duplicate/missed-notice risk and clarify channels, recipients and delivery failure behavior.

**Пример ответа (RU)**

Обновить FR уведомления и закрыть вопрос порога; протестировать оба момента и отмену повторного уведомления после возврата. Добавить риск дубликатов или пропусков; уточнить каналы, получателей и действия при сбое доставки.

### Q33 — Change request / Запрос на изменение

**Source / Основа:** EN: T12–T14 (change) · RU: T12–T14 (изменение) · **Turns:** T12, T13, T14

**Question (EN)**

Finance now requires an option to dispute a damage charge before payment. The manager still assesses damage. What is the impact?

**Вопрос (RU)**

Финансы теперь требуют дать студентам возможность оспорить начисление до оплаты. Руководитель лаборатории по-прежнему оценивает повреждение. Каков эффект?

**Hints / Подсказки**

1. **EN:** Introduce a dispute workflow, not automatic cancellation.
   **RU:** Добавьте процесс оспаривания, а не автоматическую отмену.
2. **EN:** Clarify liability and payment status.
   **RU:** Уточните ответственность и статус платежа.

**Model answer (EN)**

Add challenge submission and review/status FRs; revise payment eligibility and acceptance criteria so a disputed charge follows the agreed decision path. Risk: unresolved cases delay collection. Ask who decides, time limits and whether payment is paused.

**Пример ответа (RU)**

Добавить FR подачи и рассмотрения спора, статусов; изменить условия оплаты и критерии приёмки для согласованного процесса спора. Риск: нерешённые споры задерживают платежи. Уточнить, кто решает, сроки и приостанавливается ли оплата.

### Q34 — Change request / Запрос на изменение

**Source / Основа:** EN: T8 (change) · RU: T8 (изменение) · **Turns:** T8

**Question (EN)**

The lab manager says equipment training expires after one year and must be renewed. How does this alter your requirements?

**Вопрос (RU)**

Руководитель лаборатории сообщает, что обучение работе с оборудованием действует один год, затем его нужно обновить. Как изменятся требования?

**Hints / Подсказки**

1. **EN:** Training may exist but be expired.
   **RU:** Запись об обучении может быть просрочена.
2. **EN:** Test the exact expiration boundary.
   **RU:** Проверьте точную границу срока действия.

**Model answer (EN)**

Revise training eligibility to require valid training at issue time; test before, at and after expiry under the agreed rule. Add stale-record risk. Clarify the expiry calculation, renewal authority and treatment of existing bookings/loans.

**Пример ответа (RU)**

Изменить допуск: обучение должно быть действительным при выдаче; проверить до, на границе и после окончания срока. Добавить риск устаревших записей. Уточнить расчёт срока, ответственное лицо и обработку текущих броней и выдач.

### Q35 — Change request / Запрос на изменение

**Source / Основа:** EN: T6, T17 (change) · RU: T6, T17 (изменение) · **Turns:** T6, T17

**Question (EN)**

The student representative asks for automatic cancellation if someone is more than 15 minutes late for pickup. What needs updating?

**Вопрос (RU)**

Представитель студентов просит автоматически отменять бронь, если пользователь опоздал за оборудованием более чем на 15 минут. Что нужно обновить?

**Hints / Подсказки**

1. **EN:** Define the cancellation clock.
   **RU:** Определите начало отсчёта отмены.
2. **EN:** Consider item availability and exceptions.
   **RU:** Учтите доступность предмета и исключения.

**Model answer (EN)**

Add a proposed no-show cancellation FR and update booking status/availability tests. Test exactly 15 minutes and just beyond it. Risk: wrongful cancellations; confirm grace-period start, lab delays, notification and exception approval before baselining.

**Пример ответа (RU)**

Добавить предложенное FR отмены неявки и обновить тесты статуса брони и доступности. Проверить ровно 15 минут и превышение порога. Риск ошибочных отмен; согласовать начало отсчёта, задержки лаборатории, уведомление и исключения.

### Q36 — Change request / Запрос на изменение

**Source / Основа:** EN: T9, T15, T21 (change) · RU: T9, T15, T21 (изменение) · **Turns:** T9, T15, T21

**Question (EN)**

The dean asks for reports that list the names of students who damaged items. How do you respond?

**Вопрос (RU)**

Декан запрашивает отчёты с именами студентов, повредивших оборудование. Как вы отреагируете?

**Hints / Подсказки**

1. **EN:** T21 protects against visibility to students.
   **RU:** T21 ограничивает видимость для студентов.
2. **EN:** Check whether the dean has permission and a valid need.
   **RU:** Проверьте полномочия декана и обоснованность потребности.

**Model answer (EN)**

Assess and validate role-specific reporting, purpose and authorized access before adding it; T21 does not itself authorize dean access. Revise reporting/security FRs and retention only if approved. Add disclosure risk and ask what identifiable data is actually necessary.

**Пример ответа (RU)**

Проверить цель, полномочия и доступ по ролям до добавления; T21 само по себе не разрешает доступ декану. При согласовании обновить требования отчётности, безопасности и хранения. Добавить риск раскрытия и уточнить, какие персональные данные действительно нужны.

### Q37 — Change request / Запрос на изменение

**Source / Основа:** EN: T11–T12; Fig. 1 (change) · RU: T11–T12; Рис. 1 (изменение) · **Turns:** T11, T12

**Question (EN)**

The existing gateway will be unavailable for two days during exam week for maintenance. Finance requests uninterrupted lending. What requirements are affected?

**Вопрос (RU)**

Действующий платёжный шлюз будет недоступен два дня на техобслуживании во время экзаменов. Финансы требуют не прерывать выдачу. Какие требования затронуты?

**Hints / Подсказки**

1. **EN:** Separate lending from payment availability.
   **RU:** Разделите доступность выдачи и оплаты.
2. **EN:** Consider deferred payment and unresolved policy.
   **RU:** Учтите отложенную оплату и нерешённую политику.

**Model answer (EN)**

Assess loan/return and payment FRs plus exam availability NFR. Propose pending charges and later reconciliation, without falsely marking paid. Add backlog/duplicate-payment risk; confirm whether unpaid charges may block lending and fallback policy.

**Пример ответа (RU)**

Оценить FR выдачи, возврата и оплаты, NFR доступности на экзаменах. Предложить ожидающие начисления и последующую сверку, не отмечая их оплаченными. Добавить риски накопления и двойной оплаты; уточнить, блокирует ли долг выдачу и порядок работы при сбое.

### Q38 — Change request / Запрос на изменение

**Source / Основа:** EN: T19 (change) · RU: T19 (изменение) · **Turns:** T19

**Question (EN)**

The lab manager introduces QR labels for every item, but some scanners fail. How should your requirements and risks change?

**Вопрос (RU)**

Руководитель лаборатории вводит QR-наклейки для каждого предмета, однако некоторые сканеры не работают. Как изменить требования и риски?

**Hints / Подсказки**

1. **EN:** Focus on correct identification, not just scanning.
   **RU:** Сосредоточьтесь на верной идентификации, а не только сканировании.
2. **EN:** Plan an authorized fallback.
   **RU:** Предусмотрите разрешённый резервный способ.

**Model answer (EN)**

Update item-identification FR to support QR and an agreed validated fallback, such as manual verified ID entry. Test unreadable/duplicate codes and wrong-item prevention. Add scanner/data risks; confirm label ownership and fallback authorization.

**Пример ответа (RU)**

Обновить FR идентификации для QR и согласованного проверяемого резервного способа, например ручного ввода проверенного ID. Проверить нечитаемые и дублирующиеся коды, защиту от ошибки выбора. Добавить риски сканеров и данных; уточнить владельца наклеек и право резервного ввода.

### Q39 — Change request / Запрос на изменение

**Source / Основа:** EN: T10–T11, T22 (change) · RU: T10–T11, T22 (изменение) · **Turns:** T10, T11, T22

**Question (EN)**

The head reports triple the expected 09:00 queue and asks for a faster issue process, while assistants ask for fewer steps. What should change?

**Вопрос (RU)**

Руководитель департамента сообщает, что очередь в 09:00 втрое больше ожидаемой, и просит ускорить выдачу, а лаборанты хотят меньше шагов. Что изменить?

**Hints / Подсказки**

1. **EN:** Revise performance and usability measures separately.
   **RU:** Разделите метрики производительности и удобства.
2. **EN:** Do not remove safety checks to gain speed.
   **RU:** Не отменяйте проверку безопасности ради скорости.

**Model answer (EN)**

Revalidate peak concurrency and response-time NFR, plus a measurable assistant task-time/usability NFR. Review issue FR/acceptance tests while retaining training verification. Risk: shortcuts violate safety; ask for actual peak volume and acceptable task time.

**Пример ответа (RU)**

Пересогласовать пиковую нагрузку и NFR времени ответа, а также измеримый NFR длительности операции для лаборанта. Пересмотреть FR выдачи и тесты, сохранив проверку обучения. Риск нарушения безопасности ради скорости; запросить реальную нагрузку и допустимое время операции.

### Q40 — Change request / Запрос на изменение

**Source / Основа:** EN: T15, T20 (change) · RU: T15, T20 (изменение) · **Turns:** T15, T20

**Question (EN)**

The head changes retention from five years to three years. Finance asks to preserve payment records longer. What impact analysis is needed?

**Вопрос (RU)**

Руководитель департамента сокращает хранение с пяти до трёх лет. Финансы просят дольше сохранять платёжные записи. Как проанализировать влияние?

**Hints / Подсказки**

1. **EN:** Different record types may have different policies.
   **RU:** Для разных типов записей могут действовать разные правила.
2. **EN:** Resolve the conflict before defining deletion dates.
   **RU:** Разрешите конфликт до определения даты удаления.

**Model answer (EN)**

Revise the retention requirement and history tests only after confirming the updated policy and its authority. Identify payment/loan data, backups and reports affected. Log the conflict, compliance and premature-deletion risks; ask Finance/head to confirm applicable periods and permitted anonymization.

**Пример ответа (RU)**

Изменять требование хранения и тесты истории только после подтверждения новой политики и полномочий. Выявить затронутые платёжные данные, выдачи, копии и отчёты. Зафиксировать конфликт, риск несоблюдения и преждевременного удаления; уточнить сроки по типам данных и допустимость обезличивания.

---

Generated from `Assignment_1_EquipLend_Defence_Question_Bank.xlsx` via `npm run import`, then this handout via `npm run export`.
