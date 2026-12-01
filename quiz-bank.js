// Private integration proposal: lifted selector behavior from the accepted public app.
// No DOM, storage, network, Firebase or student identities.
const totalQuestions=25,MAX_FLASHCARD_TOPICS=20;
const TOPIC_DISPLAY_ORDER = [
  'Java',
  'SDLC',
  'STLC',
  'Git',
  'GitHub',
  'Jenkins',
  'Docker',
  'ServiceNow',
  'Testing Types',
  'Agile & Scrum',
  'Requirements',
  'Design',
  'Defects & Bug Tracking',
  'Test Artifacts',
  'Maintenance',
  'Deployment & DevOps',
  'General Concepts', 'Playwright', 'Cypress'
];
const GUARANTEED_TOPIC_FALLBACKS = ['Java', 'Git', 'GitHub', 'Jenkins', 'Docker', 'ServiceNow'];
const TOPIC_KEYWORDS = [
  { topic: 'ServiceNow', patterns: ['servicenow', 'service now', 'incident', 'change request', 'problem ticket', 'service catalog', 'catalog item', 'assignment group', 'sla', 'cmdb'] },
  { topic: 'GitHub', patterns: ['github', 'pull request', 'pr review', 'repository hosting', 'fork', 'github actions'] },
  { topic: 'Git', patterns: ['git ', 'git:', 'version control', 'commit', 'staging area', 'branch', 'merge', 'clone', 'checkout', 'git status', 'git add', 'git commit', 'git pull', 'git push'] },
  { topic: 'Jenkins', patterns: ['jenkins', 'build job', 'pipeline job', 'console log', 'workspace', 'build trigger', 'cron trigger', 'artifact archive'] },
  { topic: 'Docker', patterns: ['docker', 'container', 'image tag', 'dockerfile', 'port mapping', 'volume mount'] },
  { topic: 'SDLC', patterns: ['sdlc', 'software development life cycle'] },
  { topic: 'STLC', patterns: ['stlc', 'software testing life cycle'] },
  { topic: 'Testing Types', patterns: ['unit test', 'integration test', 'system test', 'acceptance test', 'testing type'] },
  { topic: 'Agile & Scrum', patterns: ['agile', 'scrum', 'sprint', 'kanban'] },
  { topic: 'Requirements', patterns: ['requirement', 'functional', 'non-functional', 'srs'] },
  { topic: 'Design', patterns: ['design', 'architecture', 'uml', 'prototype'] },
  { topic: 'Defects & Bug Tracking', patterns: ['defect', 'bug', 'severity', 'priority'] },
  { topic: 'Test Artifacts', patterns: ['test case', 'test plan', 'traceability', 'rtm'] },
  { topic: 'Java', patterns: ['java', 'jvm', 'jdk', 'jre', 'class', 'object', 'inheritance', 'polymorphism'] },
  { topic: 'Maintenance', patterns: ['maintenance', 'production support', 'patch'] },
  { topic: 'Deployment & DevOps', patterns: ['deployment', 'deploy', 'release', 'rollback', 'staging', 'production environment', 'devops', 'ci/cd'] }
];

function getJavaW3PracticeQuestions() {
  return [
    {
      question: 'Java code output: what is printed?',
      code: [
        'class Main {',
        '  public static void main(String[] args) {',
        '    System.out.println("Hello Java");',
        '  }',
        '}'
      ].join('\n'),
      choices: ['Hello Java', 'Hello', 'Java', 'No output'],
      answer: 0
    },
    {
      question: 'Java code output: what value is printed?',
      code: [
        'class Main {',
        '  public static void main(String[] args) {',
        '    int total = 10 + 5;',
        '    System.out.println(total);',
        '  }',
        '}'
      ].join('\n'),
      choices: ['10', '15', '105', '5'],
      answer: 1
    },
    {
      question: 'Java code output: what is printed by the loop?',
      code: [
        'for (int i = 1; i <= 3; i++) {',
        '  System.out.print(i);',
        '}'
      ].join('\n'),
      choices: ['012', '123', '1234', '111'],
      answer: 1
    },
    {
      question: 'Java code output: which word is printed?',
      code: [
        'int age = 18;',
        'if (age >= 18) {',
        '  System.out.println("Adult");',
        '} else {',
        '  System.out.println("Minor");',
        '}'
      ].join('\n'),
      choices: ['Adult', 'Minor', '18', 'No output'],
      answer: 0
    },
    {
      question: 'Java code output: what does this String comparison print?',
      code: [
        'String a = "QA";',
        'String b = "QA";',
        'System.out.println(a.equals(b));'
      ].join('\n'),
      choices: ['true', 'false', 'QA', 'Compilation error'],
      answer: 0
    },
    {
      question: 'Java arrays: what is printed?',
      code: [
        'int[] numbers = {2, 4, 6};',
        'System.out.println(numbers.length);'
      ].join('\n'),
      choices: ['2', '3', '4', '6'],
      answer: 1
    },
    {
      question: 'Java methods: which result is printed?',
      code: [
        'static int add(int a, int b) {',
        '  return a + b;',
        '}',
        'System.out.println(add(2, 3));'
      ].join('\n'),
      choices: ['2', '3', '5', '23'],
      answer: 2
    },
    {
      question: 'Java OOP: what is printed because of method overriding?',
      code: [
        'class Animal { String sound() { return "sound"; } }',
        'class Dog extends Animal { String sound() { return "bark"; } }',
        'Animal pet = new Dog();',
        'System.out.println(pet.sound());'
      ].join('\n'),
      choices: ['sound', 'bark', 'Dog', 'Animal'],
      answer: 1
    },
    {
      question: 'Java constructors: what is printed?',
      code: [
        'class Car {',
        '  String model;',
        '  Car(String model) { this.model = model; }',
        '}',
        'Car car = new Car("Civic");',
        'System.out.println(car.model);'
      ].join('\n'),
      choices: ['Car', 'model', 'Civic', 'null'],
      answer: 2
    },
    {
      question: 'Java encapsulation: which value is printed through the getter?',
      code: [
        'class Counter {',
        '  private int value = 7;',
        '  int getValue() { return value; }',
        '}',
        'System.out.println(new Counter().getValue());'
      ].join('\n'),
      choices: ['0', '7', 'value', 'private'],
      answer: 1
    },
    {
      question: 'Java static members: what is printed?',
      code: [
        'class Visit { static int count = 0; }',
        'Visit.count++;',
        'Visit.count++;',
        'System.out.println(Visit.count);'
      ].join('\n'),
      choices: ['0', '1', '2', 'Compilation error'],
      answer: 2
    },
    {
      question: 'Java array update: what is printed after changing one element?',
      code: [
        'String[] names = {"Ana", "Bo"};',
        'names[1] = "Cam";',
        'System.out.println(names[1]);'
      ].join('\n'),
      choices: ['Ana', 'Bo', 'Cam', '2'],
      answer: 2
    },
    {
      question: 'Java method overloading: which result is printed?',
      code: [
        'class MathBox {',
        '  int add(int a, int b) { return a + b; }',
        '  int add(int a, int b, int c) { return a + b + c; }',
        '}',
        'System.out.println(new MathBox().add(1, 2, 3));'
      ].join('\n'),
      choices: ['3', '6', '123', 'Compilation error'],
      answer: 1
    },
    {
      question: 'Java object fields: what is printed after setting the field?',
      code: [
        'class Student {',
        '  String name;',
        '}',
        'Student student = new Student();',
        'student.name = "Mia";',
        'System.out.println(student.name);'
      ].join('\n'),
      choices: ['Student', 'name', 'Mia', 'null'],
      answer: 2
    },
    {
      question: 'Java setter method: what value is printed?',
      code: [
        'class Account {',
        '  private int balance;',
        '  void setBalance(int balance) {',
        '    this.balance = balance;',
        '  }',
        '  int getBalance() {',
        '    return balance;',
        '  }',
        '}',
        'Account account = new Account();',
        'account.setBalance(50);',
        'System.out.println(account.getBalance());'
      ].join('\n'),
      choices: ['0', '50', 'balance', 'Compilation error'],
      answer: 1
    },
    {
      question: 'Java do-while loop: what is printed?',
      code: [
        'int i = 5;',
        'do {',
        '  System.out.println(i);',
        '} while (i < 5);'
      ].join('\n'),
      choices: ['5', 'No output', '4', 'Compilation error'],
      answer: 0
    },
    {
      question: 'Java boolean logic: what does this print?',
      code: [
        'boolean ready = true;',
        'boolean blocked = true;',
        'System.out.println(ready && !blocked);'
      ].join('\n'),
      choices: ['true', 'false', 'ready', 'blocked'],
      answer: 1
    },
    {
      question: 'Java ternary operator: which word is printed?',
      code: [
        'int score = 82;',
        'String result = score >= 70 ? "pass" : "review";',
        'System.out.println(result);'
      ].join('\n'),
      choices: ['pass', 'review', '82', 'true'],
      answer: 0
    },
    {
      question: 'Java enhanced for loop: what sum is printed?',
      code: [
        'int sum = 0;',
        'for (int n : new int[] {1, 2, 3}) {',
        '  sum += n;',
        '}',
        'System.out.println(sum);'
      ].join('\n'),
      choices: ['3', '6', '123', '0'],
      answer: 1
    },
    {
      question: 'Java interface polymorphism: what is printed?',
      code: [
        'interface Alert { String send(); }',
        'class EmailAlert implements Alert {',
        '  public String send() { return "sent"; }',
        '}',
        'Alert alert = new EmailAlert();',
        'System.out.println(alert.send());'
      ].join('\n'),
      choices: ['Alert', 'EmailAlert', 'sent', 'send'],
      answer: 2
    },
    {
      question: 'Java abstract class: what is printed?',
      code: [
        'abstract class Shape { abstract String name(); }',
        'class Circle extends Shape { String name() { return "circle"; } }',
        'Shape shape = new Circle();',
        'System.out.println(shape.name());'
      ].join('\n'),
      choices: ['Shape', 'Circle', 'circle', 'abstract'],
      answer: 2
    },
    {
      question: 'Java field default values: what is printed for an int field?',
      code: [
        'class Score { int value; }',
        'Score score = new Score();',
        'System.out.println(score.value);'
      ].join('\n'),
      choices: ['0', 'null', 'undefined', 'Compilation error'],
      answer: 0
    },
    {
      question: 'Java this keyword: what is printed?',
      code: [
        'class Ticket {',
        '  int id;',
        '  Ticket(int id) { this.id = id; }',
        '}',
        'System.out.println(new Ticket(5).id);'
      ].join('\n'),
      choices: ['0', '5', 'id', 'this'],
      answer: 1
    },
    {
      question: 'Java break statement: what is printed?',
      code: [
        'for (int i = 0; i < 4; i++) {',
        '  if (i == 2) break;',
        '  System.out.print(i);',
        '}'
      ].join('\n'),
      choices: ['01', '012', '0123', '23'],
      answer: 0
    },
    {
      question: 'Java String concatenation: what is printed?',
      code: [
        'String topic = "Java";',
        'int level = 101;',
        'System.out.println(topic + level);'
      ].join('\n'),
      choices: ['Java101', 'Java 101', 'topic101', 'Compilation error'],
      answer: 0
    }
  ];
}

function getGeneralSoftwarePracticeQuestions() {
  return [
    { question: 'SDLC scenario: which phase defines project scope, schedule, and resources?', choices: ['Planning', 'Testing', 'Deployment', 'Maintenance'], answer: 0 },
    { question: 'SDLC scenario: which phase turns business needs into documented requirements?', choices: ['Design', 'Requirement Analysis', 'Implementation', 'Deployment'], answer: 1 },
    { question: 'SDLC scenario: which phase creates architecture, database, and UI plans before coding?', choices: ['Planning', 'Design', 'Testing', 'Maintenance'], answer: 1 },
    { question: 'SDLC scenario: which phase builds the actual application code?', choices: ['Implementation', 'Planning', 'Test Closure', 'Production Support'], answer: 0 },
    { question: 'SDLC scenario: which phase releases the tested application to users?', choices: ['Design', 'Deployment', 'Requirement Analysis', 'Unit Testing'], answer: 1 },
    { question: 'STLC scenario: which phase reviews requirements to identify what must be tested?', choices: ['Requirement Analysis', 'Test Closure', 'Deployment', 'Design'], answer: 0 },
    { question: 'STLC scenario: which phase defines test scope, resources, schedule, and risks?', choices: ['Test Planning', 'Implementation', 'Production Support', 'Coding'], answer: 0 },
    { question: 'STLC scenario: which phase writes detailed steps and expected results?', choices: ['Environment Setup', 'Test Case Development', 'Deployment', 'Maintenance'], answer: 1 },
    { question: 'STLC scenario: which phase runs test cases and logs defects?', choices: ['Test Execution', 'Design', 'Planning', 'Requirement Gathering'], answer: 0 },
    { question: 'STLC scenario: which phase summarizes results and lessons learned?', choices: ['Test Closure', 'Coding', 'Deployment', 'Backlog Grooming'], answer: 0 },
    { question: 'Git scenario: a developer wants to see changed files before committing. Which command fits?', choices: ['git status', 'git log', 'git branch', 'git remote'], answer: 0 },
    { question: 'Git concept: what is the staging area used for?', choices: ['Preparing changes for a commit', 'Listing remote branches', 'Naming a repository', 'Viewing commit history'], answer: 0 },
    { question: 'Git concept: what does git clone create?', choices: ['A local repository copy', 'A staging area snapshot', 'A commit message only', 'A branch merge only'], answer: 0 },
    { question: 'GitHub scenario: a teammate wants review before merging code. Which GitHub feature fits?', choices: ['Pull request', 'Issue', 'Fork', 'README'], answer: 0 },
    { question: 'GitHub concept: what does a repository hold?', choices: ['Project files and history', 'Pull request comments only', 'Issue labels only', 'Review approvals only'], answer: 0 },
    { question: 'GitHub concept: what does branch protection help enforce?', choices: ['Repository merge rules', 'Issue title format', 'README length', 'Fork visibility'], answer: 0 },
    { question: 'Jenkins scenario: a build failed and QA needs the error output. Where should they look?', choices: ['Console log', 'Workspace cleanup', 'Artifact archive', 'Pipeline stage name'], answer: 0 },
    { question: 'Jenkins concept: what is a build job?', choices: ['A configured automation task', 'A console log message', 'A workspace folder only', 'An artifact file only'], answer: 0 },
    { question: 'Jenkins concept: what is an artifact?', choices: ['A saved build output', 'A trigger schedule', 'A console error', 'A workspace checkout'], answer: 0 },
    { question: 'Docker scenario: a web app runs inside a container and must be reachable from the host. What is needed?', choices: ['Port mapping', 'Image tag', 'Dockerfile comment', 'Container name'], answer: 0 },
    { question: 'Docker concept: what is an image?', choices: ['A reusable template for containers', 'A running container process', 'A host port rule', 'A volume mount path'], answer: 0 },
    { question: 'Docker concept: what does a Dockerfile define?', choices: ['Image build steps', 'Container runtime logs', 'Volume data contents', 'Port traffic history'], answer: 0 },
    { question: 'ServiceNow scenario: a user cannot access email and needs service restored. Which record fits?', choices: ['Incident', 'Problem ticket', 'Change request', 'Service catalog request'], answer: 0 },
    { question: 'ServiceNow scenario: a planned firewall update needs approval before release. Which record fits?', choices: ['Change request', 'Incident', 'Problem ticket', 'Service catalog request'], answer: 0 },
    { question: 'ServiceNow concept: what does an SLA measure?', choices: ['Response or resolution target', 'Incident category only', 'Change approval group', 'Problem root cause note'], answer: 0 },
    { question: 'ServiceNow concept: what does an assignment group do?', choices: ['Routes work to a support team', 'Sets incident priority only', 'Approves every change request', 'Closes every problem ticket'], answer: 0 },
    { question: 'Deployment & DevOps scenario: a release has a severe issue and must return to the previous version. What is needed?', choices: ['Rollback plan', 'Staging environment', 'Deployment window', 'Release checklist'], answer: 0 },
    { question: 'Deployment & DevOps concept: what is release readiness?', choices: ['Confirmation that deployment conditions are met', 'Production users receiving a release', 'Rollback after a failed release', 'Staging environment naming'], answer: 0 },
    { question: 'Deployment & DevOps concept: what is a deployment window?', choices: ['Approved time for release activity', 'Production support ticket status', 'Rollback checklist owner', 'Staging test account'], answer: 0 },
    { question: 'Testing Types: which testing checks that recent changes did not break existing behavior?', choices: ['Regression testing', 'Smoke testing', 'Load testing', 'Usability testing'], answer: 0 },
    { question: 'Testing Types: which testing quickly verifies that a build is stable enough for deeper QA?', choices: ['Smoke testing', 'Acceptance testing', 'Security testing', 'Localization testing'], answer: 0 },
    { question: 'Testing Types: which testing validates a small bug fix or narrow feature change?', choices: ['Sanity testing', 'Performance testing', 'Compatibility testing', 'Exploratory testing'], answer: 0 },
    { question: 'Testing Types: which testing checks multiple modules working together?', choices: ['Integration testing', 'Unit testing', 'Static testing', 'Alpha testing'], answer: 0 },
    { question: 'Testing Types: which testing confirms the full product works end to end?', choices: ['System testing', 'Unit testing', 'Code review', 'Branch testing'], answer: 0 },
    { question: 'Agile & Scrum: which event plans the work selected for the next Sprint?', choices: ['Sprint Planning', 'Daily Scrum', 'Sprint Review', 'Retrospective'], answer: 0 },
    { question: 'Agile & Scrum: which event inspects progress and blockers each day?', choices: ['Daily Scrum', 'Sprint Review', 'Release Planning', 'Backlog Freeze'], answer: 0 },
    { question: 'Agile & Scrum: which role owns product priority and the backlog?', choices: ['Product Owner', 'Scrum Master', 'QA Lead', 'Release Manager'], answer: 0 },
    { question: 'Agile & Scrum: which role facilitates Scrum and removes blockers?', choices: ['Scrum Master', 'Product Owner', 'Database Admin', 'Business Sponsor'], answer: 0 },
    { question: 'Agile & Scrum: which artifact lists ordered work for the product?', choices: ['Product Backlog', 'Test Summary Report', 'RTM', 'Deployment Script'], answer: 0 },
    { question: 'Requirements: which statement describes a functional requirement?', choices: ['What the system must do', 'How fast the page must load', 'Which server hosts the app', 'How the sprint is scheduled'], answer: 0 },
    { question: 'Requirements: which statement describes a non-functional requirement?', choices: ['The app must support 500 users at once', 'The user can reset a password', 'The admin can add products', 'The form saves an address'], answer: 0 },
    { question: 'Defects & Bug Tracking: what does severity describe?', choices: ['Impact of the defect', 'Order of fixing work', 'Developer seniority', 'Sprint length'], answer: 0 },
    { question: 'Defects & Bug Tracking: what does priority describe?', choices: ['Urgency of fixing the defect', 'How many testers found it', 'How old the ticket is', 'Which browser was used'], answer: 0 },
    { question: 'Test Artifacts: what does an RTM connect?', choices: ['Requirements to test cases', 'Developers to branches', 'Users to roles', 'Servers to ports'], answer: 0 }
  ];
}

function getTopicPracticeQuestions(topic) {
  if (topic === 'Java') return getJavaW3PracticeQuestions();

  const generalPractice = getGeneralSoftwarePracticeQuestions();
  const matchingTopicPractice = generalPractice.filter((question) => detectTopic(question.question) === topic);
  return matchingTopicPractice.length ? matchingTopicPractice : generalPractice;
}

function javaQuestionText(question) {
  return [
    question.question,
    question.code,
    ...(Array.isArray(question.choices) ? question.choices : [])
  ].join(' ').toLowerCase();
}

function isBeginnerJavaQuestion(question) {
  const text = javaQuestionText(question);
  const advancedPatterns = [
    'arraylist', 'hashmap', 'linkedlist', 'collection', 'collections', ' map<', ' list<', ' set<',
    'exception', 'try', 'catch', 'finally', 'throw', 'throws',
    'jvm', 'jdk', 'jre', 'thread', 'synchronized', 'volatile',
    'stream', 'lambda', 'generic', 'annotation', 'reflection',
    'file', 'jdbc', 'database', 'selenium', 'framework'
  ];
  const beginnerPatterns = [
    'java', 'class', 'object', 'constructor', 'method', 'field', 'this',
    'extends', 'implements', 'interface', 'abstract', 'inheritance', 'polymorphism',
    'encapsulation', 'overriding', 'overloading', 'private', 'public', 'static',
    'loop', 'for (', 'while', 'break', 'array', '[]', 'string', 'equals',
    'if', 'else', 'boolean', 'int ', 'variable', 'return', 'print', 'output'
  ];

  return beginnerPatterns.some((pattern) => text.includes(pattern))
    && !advancedPatterns.some((pattern) => text.includes(pattern));
}

function filterTopicQuestions(topic, candidateQuestions) {
  if (topic !== 'Java') return candidateQuestions;
  return candidateQuestions.filter(isBeginnerJavaQuestion);
}

function questionIdentity(question) {
  const code = question.code ? ` ${question.code}` : '';
  return `${question.question || ''}${code}`.toLowerCase().replace(/\s+/g, ' ').trim();
}

function addUniqueQuestions(target, seen, candidates, maxCount) {
  candidates.forEach((question) => {
    if (target.length >= maxCount) return;
    const key = questionIdentity(question);
    if (!key || seen.has(key)) return;
    seen.add(key);
    target.push(question);
  });
}

function completeQuestionSet(bank, topic, topicQuestions, count = totalQuestions) {
  const completed = [];
  const seen = new Set();
  const filteredTopicQuestions = filterTopicQuestions(topic, topicQuestions);
  const sameTopicQuestions = filterTopicQuestions(
    topic,
    bank.filter((question) => detectTopic(question.question) === topic)
  );
  const topicPracticeQuestions = filterTopicQuestions(topic, getTopicPracticeQuestions(topic));
  const broadPractice = topic === 'Java'
    ? getJavaW3PracticeQuestions()
    : [...getTopicPracticeQuestions(topic), ...getGeneralSoftwarePracticeQuestions()];

  // Prefer the published daily bank over historical numbered lifecycle questions.
  // Stable selection keeps review and quiz identical even after a page reload.
  if (topic === 'SDLC' || topic === 'STLC') {
    addUniqueQuestions(completed, seen, sameTopicQuestions.filter(question =>
      new RegExp(`^${topic}\\b`, 'i').test(question.question)), count);
  }
  addUniqueQuestions(completed, seen, filteredTopicQuestions, count);
  addUniqueQuestions(completed, seen, sameTopicQuestions, count);
  addUniqueQuestions(completed, seen, topicPracticeQuestions, count);
  addUniqueQuestions(completed, seen, broadPractice, count);

  while (completed.length < count && broadPractice.length) {
    const fallback = broadPractice[completed.length % broadPractice.length];
    completed.push({
      ...fallback,
      question: `${fallback.question} (practice review ${completed.length + 1})`
    });
  }

  return completed.slice(0, count);
}

function detectTopic(questionText = '') {
  const text = questionText.toLowerCase();
  const explicitTopic = TOPIC_DISPLAY_ORDER.find((topic) =>
    text === topic.toLowerCase()
      || text.startsWith(`${topic.toLowerCase()}:`)
      || text.startsWith(`${topic.toLowerCase()} `)
  );
  if (explicitTopic) return explicitTopic;

  const found = TOPIC_KEYWORDS.find(({ patterns }) => patterns.some((pattern) => text.includes(pattern)));
  return found ? found.topic : 'General Concepts';
}


function ensureJavaTopic(bank, topicMap) {
  const normalized = new Map(topicMap);
  GUARANTEED_TOPIC_FALLBACKS.forEach((topic) => {
    if (!normalized.has(topic)) {
      normalized.set(topic, getTopicPracticeQuestions(topic));
    }
  });

  [...normalized.keys()].forEach((topic) => {
    normalized.set(topic, completeQuestionSet(bank, topic, normalized.get(topic) || [], totalQuestions));
  });

  return normalized;
}

function buildTopicMap(questions) {
  const grouped = new Map();
  questions.forEach((question) => {
    const topic = ['Playwright','Cypress'].includes(question.topic) ? question.topic : detectTopic(question.question);
    if (!grouped.has(topic)) grouped.set(topic, []);
    grouped.get(topic).push(question);
  });

  const sortedEntries = [...grouped.entries()].sort((a, b) => {
    const countDifference = b[1].length - a[1].length;
    if (countDifference) return countDifference;
    const aIndex = TOPIC_DISPLAY_ORDER.indexOf(a[0]);
    const bIndex = TOPIC_DISPLAY_ORDER.indexOf(b[0]);
    return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
  });
  const limitedEntries = sortedEntries.slice(0, MAX_FLASHCARD_TOPICS);
  return ensureJavaTopic(questions, new Map(limitedEntries));
}

export {detectTopic,buildTopicMap};
export function selectTopicQuestions(bank,topic){const selected=buildTopicMap(bank).get(topic);if(!selected)throw Error('Unknown quiz topic');return selected.slice(0,25);}
export function canonicalQuestion(question){if(!question||typeof question.question!=='string'||!Array.isArray(question.choices)||question.choices.length!==4||question.choices.some(c=>typeof c!=='string')||!Number.isInteger(question.answer)||question.answer<0||question.answer>3)throw Error('Invalid question');return JSON.stringify({question:question.question,code:typeof question.code==='string'?question.code:'',choices:[...question.choices],answer:question.answer});}
export async function questionFingerprint(question){const bytes=new TextEncoder().encode(canonicalQuestion(question));const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');}
export async function bankBytesFingerprint(bytes){const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');}
// For schema-v1 capture, preserve separately displayed code inside the original
// question text. Do not reconstruct code for earlier saved attempts.
export function questionSnapshotText(question){return typeof question.code==='string'&&question.code.length?question.question+'\n\nCode shown with this question:\n'+question.code:question.question;}

export async function topicBankFingerprint(topic,selected25){if(typeof topic!=='string'||!Array.isArray(selected25)||selected25.length!==25)throw Error('Invalid topic bank');const bytes=new TextEncoder().encode(JSON.stringify({topic,questions:selected25.map(q=>JSON.parse(canonicalQuestion(q)))}));return bankBytesFingerprint(bytes);}
