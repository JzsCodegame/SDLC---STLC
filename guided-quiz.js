import {loadCoveredBank} from './covered-bank.js';
import { loadQuestionsFromFirestore, saveQuizAttemptToFirestore } from './firebase-config.js?v=private-attempts-20261017';
import {createQuizAttemptSession} from './quiz-attempt-session.js';
import {buildTopicMap as selectedBankTopics,questionFingerprint,topicBankFingerprint} from './quiz-bank.js';
import {resultView} from './result-policy.js';
let bankTopics=new Map(), questionLinks=new Map(), topicBankIds=new Map(), activeBankId='';

const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

const nameInput = document.getElementById('student-name');
const studentDisplay = document.getElementById('student-display');
const timerDisplay = document.getElementById('timer');
const progressDisplay = document.getElementById('progress');
const questionText = document.getElementById('question-text');
const questionCode = document.getElementById('question-code');
const choicesForm = document.getElementById('choices');
const resultSummary = document.getElementById('result-summary');
const recentScoresContainer = document.getElementById('recent-scores');

const flashcardList = document.getElementById('flashcard-list');
const flashcardTopicSelect = document.getElementById('flashcard-topic');
const flashcardTopicCount = document.getElementById('flashcard-topic-count');
const flashcardCarousel = document.getElementById('flashcard-carousel');
const flashcardCard = document.getElementById('flashcard-card');
const flashcardPrevBtn = document.getElementById('flashcard-prev');
const flashcardNextBtn = document.getElementById('flashcard-next');
const flashcardPosition = document.getElementById('flashcard-position');
const quizTopicSelect = document.getElementById('quiz-topic');
const javaPracticeLab = document.getElementById('java-practice-lab');
const javaLabLaunch = document.getElementById('java-lab-launch');
const javaPracticeDialog = document.getElementById('java-practice-dialog');
const javaPracticeTitle = document.getElementById('java-practice-title');
const javaLabClose = document.getElementById('java-lab-close');
const javaEditor = document.getElementById('java-editor');
const javaOutput = document.getElementById('java-output');
const javaResetBtn = document.getElementById('java-reset-btn');
const javaOutputBtn = document.getElementById('java-output-btn');

let questions = [];
let currentIndex = 0;
let score = 0;
let activeQuizTopic = '';
let quizAttemptSession = null;
let quizFinished = false;
let timer = null;
let timeRemaining = 300;
let studentName = '';
let selectedQuizQuestions = [];
let selectedQuizTopic = 'SDLC';
let availableTopics = new Map();
let currentFlashcardQuestions = [];
let currentFlashcardTopic = 'SDLC';
let currentFlashcardIndex = 0;
const totalQuestions = 25;
const DEFAULT_QUIZ_SECONDS = 300;
const JAVA_QUIZ_SECONDS = 600;
const SCORES_REFRESH_INTERVAL = 30000; // 30 seconds
const FIRESTORE_PROCESSING_DELAY = 1000; // 1 second
const MAX_FLASHCARD_TOPICS = 20;
const FLASHCARDS_PER_TOPIC = totalQuestions;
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
  'General Concepts'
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
const JAVA_LAB_SAMPLE = {
  code: [
    'class Main {',
    '  public static void main(String[] args) {',
    '    int score = 82;',
    '    String result = score >= 70 ? "pass" : "review";',
    '    System.out.println(result);',
    '  }',
    '}'
  ].join('\n'),
  output: 'pass'
};
let restoreJavaLabFocus = true;

// Helper functions to prevent copy/paste during quiz
function preventCopyPaste(event) {
  event.preventDefault();
}

function preventKeyboardShortcuts(event) {
  // Prevent Ctrl+C, Ctrl+V, Ctrl+X, Cmd+C, Cmd+V, Cmd+X
  const key = event.key.toLowerCase();
  if ((event.ctrlKey || event.metaKey) && (key === 'a' || key === 'c' || key === 'v' || key === 'x')) {
    event.preventDefault();
  }
}

function clearQuizSelection() {
  const selection = document.getSelection();
  if (!selection || selection.isCollapsed) return;

  const anchorNode = selection.anchorNode;
  const focusNode = selection.focusNode;

  if (quizScreen.contains(anchorNode) || quizScreen.contains(focusNode)) {
    selection.removeAllRanges();
  }
}

function enableCopyPasteBlocking() {
  document.addEventListener('copy', preventCopyPaste);
  document.addEventListener('cut', preventCopyPaste);
  document.addEventListener('paste', preventCopyPaste);
  document.addEventListener('contextmenu', preventCopyPaste);
  document.addEventListener('keydown', preventKeyboardShortcuts);
  document.addEventListener('selectionchange', clearQuizSelection);
}

function disableCopyPasteBlocking() {
  document.removeEventListener('copy', preventCopyPaste);
  document.removeEventListener('cut', preventCopyPaste);
  document.removeEventListener('paste', preventCopyPaste);
  document.removeEventListener('contextmenu', preventCopyPaste);
  document.removeEventListener('keydown', preventKeyboardShortcuts);
  document.removeEventListener('selectionchange', clearQuizSelection);
}


function getBundledFallbackQuestions() {
  const javaQuestions = getJavaW3PracticeQuestions();
  return javaQuestions.slice(0, 25);
}

function renderEmptyFlashcardState(message) {
  if (!flashcardList) return;
  flashcardList.querySelectorAll('details').forEach((item) => item.remove());
  if (flashcardCard) flashcardCard.innerHTML = '';
  if (flashcardCarousel) flashcardCarousel.classList.add('hidden');
  if (flashcardPosition) flashcardPosition.textContent = '';
  if (flashcardPrevBtn) flashcardPrevBtn.disabled = true;
  if (flashcardNextBtn) flashcardNextBtn.disabled = true;
  if (flashcardTopicCount) flashcardTopicCount.textContent = message;
}

// Load questions from questions.json with fallback to Firestore
async function loadQuestions(){
 startBtn.disabled=true;const bankNotice=document.createElement('p');bankNotice.setAttribute('role','status');startBtn.before(bankNotice);
 try{const loaded=await loadCoveredBank();questions=loaded.bank;bankTopics=loaded.topics;questionLinks=loaded.links;topicBankIds=loaded.ids;renderFlashcardList();startBtn.disabled=false;bankNotice.textContent=loaded.saved?'Using the last fully covered saved bank. A newer bank could not be verified; this attempt keeps the saved set.':'19 topics ready · 25 matched study checks per quiz.';restoreStudyContext();}catch{renderEmptyFlashcardState('The covered question set could not be loaded. Reload before starting a quiz.');}
}
function restoreStudyContext(){
 const params=new URLSearchParams(location.search),topic=params.get('topic');
 if(topic&&bankTopics.has(topic)){quizTopicSelect.value=topic;quizTopicSelect.dispatchEvent(new Event('change'));}
 const wanted=(params.get('studyItem')||'').replace(/^q-/,'');
 if(/^[a-f0-9]{64}$/.test(wanted)){const i=currentFlashcardQuestions.findIndex(q=>q.__studyId===wanted);if(i>=0){currentFlashcardIndex=i;renderCurrentFlashcard();document.querySelector('#open-flashcard-review')?.click();}}
}

// Initialize questions on page load
loadQuestions();

// Load and display recent scores
function populateQuizTopicDropdown(topicMap) {
  if (!quizTopicSelect) return;

  quizTopicSelect.innerHTML = '';
  const orderedTopics = [...topicMap.keys()];
  const javaIndex = orderedTopics.indexOf('Java');
  if (javaIndex > -1) orderedTopics.splice(javaIndex, 1);
  if (topicMap.has('Java') || !orderedTopics.length) orderedTopics.unshift('Java');

  orderedTopics.forEach((topic) => {
    const option = document.createElement('option');
    option.value = topic;
    option.textContent = topic;
    quizTopicSelect.appendChild(option);
  });

  if (topicMap.has('SDLC')) quizTopicSelect.value = 'SDLC';
  syncJavaPracticeLab();
}

function syncJavaPracticeLab() {
  if (!javaPracticeLab) return;

  const isJavaTopic = (quizTopicSelect?.value || 'Java') === 'Java';
  javaPracticeLab.classList.toggle('hidden', !isJavaTopic);

  if (!isJavaTopic && javaPracticeDialog?.open) {
    restoreJavaLabFocus = false;
    javaPracticeDialog.close();
  }

  if (isJavaTopic && javaEditor && !javaEditor.value.trim()) {
    javaEditor.value = JAVA_LAB_SAMPLE.code;
  }
}

function resetJavaPracticeLab() {
  if (!javaEditor || !javaOutput) return;
  javaEditor.value = JAVA_LAB_SAMPLE.code;
  javaOutput.textContent = '';
}

function showJavaPracticeOutput() {
  if (!javaOutput) return;
  javaOutput.textContent = JAVA_LAB_SAMPLE.output;
}

function syncFlashcardsToQuizTopic() {
  syncJavaPracticeLab();

  const selectedTopic = quizTopicSelect?.value;
  if (!selectedTopic || !flashcardTopicSelect || !availableTopics.has(selectedTopic)) return;

  flashcardTopicSelect.value = selectedTopic;
  renderFlashcardTopic(availableTopics, selectedTopic);
}

quizTopicSelect?.addEventListener('change', syncFlashcardsToQuizTopic);
javaResetBtn?.addEventListener('click', resetJavaPracticeLab);
javaOutputBtn?.addEventListener('click', showJavaPracticeOutput);
javaLabLaunch?.addEventListener('click', () => {
  restoreJavaLabFocus = true;
  javaPracticeDialog?.showModal();
  document.documentElement.classList.add('java-practice-open');
  javaPracticeTitle?.focus({ preventScroll: true });
});
javaLabClose?.addEventListener('click', () => javaPracticeDialog?.close());
javaPracticeDialog?.addEventListener('close', () => {
  document.documentElement.classList.remove('java-practice-open');
  if (restoreJavaLabFocus) javaLabLaunch?.focus({ preventScroll: true });
  restoreJavaLabFocus = true;
});
javaPracticeDialog?.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const controls = [...javaPracticeDialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(element => element.getClientRects().length > 0);
  const first = controls[0], last = controls.at(-1);
  if (event.shiftKey && (document.activeElement === first || document.activeElement === javaPracticeTitle)) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
});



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

function completeQuestionSet(topic, topicQuestions, count = totalQuestions) {
  const completed = [];
  const seen = new Set();
  const filteredTopicQuestions = filterTopicQuestions(topic, topicQuestions);
  const sameTopicQuestions = filterTopicQuestions(
    topic,
    questions.filter((question) => detectTopic(question.question) === topic)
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

function getQuestionDisplayParts(question) {
  let prompt = String(question.question || '').trim();
  let code = String(question.code || '').trim();
  const codeFenceMatch = prompt.match(/```(?:java)?\s*([\s\S]*?)```/i);

  if (!code && codeFenceMatch) {
    code = codeFenceMatch[1].trim();
  }

  if (codeFenceMatch) {
    prompt = prompt.replace(codeFenceMatch[0], '').replace(/\s+/g, ' ').trim();
  }

  return { prompt, code };
}

function getCorrectChoice(question) {
  const answerIndex = Number(question.answer);
  if (!Array.isArray(question.choices) || !Number.isInteger(answerIndex)) return '';
  return String(question.choices[answerIndex] || '').trim();
}

function buildFlashcardExplanation(question, topic) {
  const answer = getCorrectChoice(question);
  const display = getQuestionDisplayParts(question);
  const prompt = `${display.prompt || question.question || ''} ${display.code || ''}`.toLowerCase();
  const detectedTopic = topic || detectTopic(question.question);

  if (!answer) {
    return 'High-level: review the question, identify the main concept, and connect it to the best matching choice.';
  }

  if (detectedTopic === 'Java') {
    if (display.code || /print|output|value/.test(prompt)) {
      return `High-level: trace the Java code step by step; the value or output resolves to "${answer}".`;
    }
    if (/oop|object|class|inheritance|polymorphism|encapsulation|method|constructor/.test(prompt)) {
      return `High-level: this is checking the Java OOP idea connected to "${answer}".`;
    }
    return `High-level: remember the Java concept represented by "${answer}" and match it to the code or wording.`;
  }

  if (/sdlc|stlc|phase|life cycle/.test(prompt)) {
    return `High-level: "${answer}" is the lifecycle step that best fits the scenario in the question.`;
  }
  if (/agile|scrum|sprint|backlog|product owner|scrum master/.test(prompt)) {
    return `High-level: "${answer}" is the Agile or Scrum role, event, or artifact the question is describing.`;
  }
  if (/defect|bug|severity|priority/.test(prompt)) {
    return `High-level: "${answer}" is the bug-tracking concept that explains impact, urgency, or defect handling.`;
  }
  if (/requirement|functional|non-functional|srs/.test(prompt)) {
    return `High-level: "${answer}" identifies the requirement type or requirement document idea being tested.`;
  }
  if (/test|testing|rtm|traceability|smoke|sanity|regression/.test(prompt)) {
    return `High-level: "${answer}" is the testing term that matches the purpose or activity in the question.`;
  }

  return `High-level: focus on "${answer}" as the core concept and connect the question wording back to it.`;
}

function getPreparedTopicQuestions(topic) {
  const topicQuestions = availableTopics.get(topic) || [];
  if (topicQuestions.length >= FLASHCARDS_PER_TOPIC) {
    return topicQuestions.slice(0, FLASHCARDS_PER_TOPIC);
  }

  return completeQuestionSet(topic, topicQuestions, FLASHCARDS_PER_TOPIC);
}

function selectQuizQuestionsByTopic(topic) {
  selectedQuizTopic = topic || 'Java';
  selectedQuizQuestions = getPreparedTopicQuestions(topic);
}

function getQuizDurationSeconds(topic = selectedQuizTopic) {
  return topic === 'Java' ? JAVA_QUIZ_SECONDS : DEFAULT_QUIZ_SECONDS;
}

startBtn.addEventListener('click', async () => {
  studentName = nameInput.value.trim();
  if (!studentName) {
    nameInput.focus();
    return;
  }

  if (!questions.length) {
    alert('Questions could not be loaded. Please try again later.');
    return;
  }

  const selectedTopic = quizTopicSelect?.value || 'Java';
  selectQuizQuestionsByTopic(selectedTopic);

  if (selectedQuizQuestions.length !== totalQuestions) {
    alert(`Could not prepare ${totalQuestions} questions for ${selectedTopic}. Please choose another topic.`);
    return;
  }


  const bankId=topicBankIds.get(selectedTopic);
  if(location.origin==='https://lab.kfk-786.com'||['127.0.0.1','localhost'].includes(location.hostname)){
   startBtn.disabled=true;
   try{const response=await fetch('./class-results.json',{method:'POST',headers:{'Content-Type':'application/json','X-Academy-Results':'1'},body:JSON.stringify({registerBank:bankId,topic:selectedTopic}),signal:AbortSignal.timeout(20000)});const data=await response.json();if(!response.ok||data.bank?.id!==bankId)throw Error('Registration unavailable');}
   catch{let note=document.querySelector('#bank-connection-status');if(!note){note=document.createElement('p');note.id='bank-connection-status';note.setAttribute('role','status');startBtn.before(note);}note.textContent='The class board connection could not be confirmed. Please try Start Quiz again shortly. Your study guide is still available.';startBtn.disabled=false;return;}
   startBtn.disabled=false;document.querySelector('#bank-connection-status')?.remove();
  }
  activeQuizTopic=selectedTopic;activeBankId=bankId;startQuiz();
});


const skipQuestion=document.createElement('button');skipQuestion.id='skip-question-btn';skipQuestion.type='button';skipQuestion.className='secondary';skipQuestion.textContent='Skip question';nextBtn.after(skipQuestion);
skipQuestion.addEventListener('click',()=>{if(quizFinished)return;currentIndex+=1;if(currentIndex>=selectedQuizQuestions.length)finishQuiz();else renderQuestion();});
nextBtn.addEventListener('click', (event) => {
  event.preventDefault();
  if (quizFinished) return;
  const selected = choicesForm.querySelector('input[name="choice"]:checked');
  if (!selected) {
    alert('Please select an answer.');
    return;
  }

  quizAttemptSession.select(currentIndex, Number(selected.value));
  const isCorrect = Number(selected.value) === selectedQuizQuestions[currentIndex].answer;
  if (isCorrect) score += 1;

  currentIndex += 1;

  if (currentIndex >= Math.min(totalQuestions, selectedQuizQuestions.length)) {
    finishQuiz();
  } else {
    renderQuestion();
  }
});

restartBtn.addEventListener('click', () => {
  resetState();
  startScreen.classList.remove('hidden');
  resultScreen.classList.add('hidden');
});

function startQuiz() {
  resetState();
  quizAttemptSession = createQuizAttemptSession({studentName, quizTopic: activeQuizTopic,
    questions: selectedQuizQuestions.slice(0, totalQuestions)});
  studentDisplay.textContent = `Student: ${studentName}`;

  document.body.classList.add('quiz-active');
  startScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');

  enableCopyPasteBlocking();
  startTimer();
  renderQuestion();
}

function renderQuestion() {
  const total = Math.min(totalQuestions, selectedQuizQuestions.length);
  const currentQuestion = selectedQuizQuestions[currentIndex];
  const display = getQuestionDisplayParts(currentQuestion);

  progressDisplay.textContent = `Question ${currentIndex + 1} of ${total}`;

  questionText.textContent = '';
  if (currentQuestion.aiGenerated) {
    const badge = document.createElement('span');
    badge.className = 'ai-badge';
    badge.textContent = '✨ AI';
    questionText.appendChild(badge);
  }
  questionText.appendChild(document.createTextNode(display.prompt || currentQuestion.question));

  if (questionCode) {
    questionCode.textContent = '';
    questionCode.classList.add('hidden');
    if (display.code) {
      questionCode.textContent = display.code;
      questionCode.classList.remove('hidden');
    }
  }

  choicesForm.innerHTML = '';
  currentQuestion.choices.forEach((choice, index) => {
    const label = document.createElement('label');
    label.className = 'choice';

    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'choice';
    input.value = index;

    const span = document.createElement('span');
    span.textContent = choice;

    label.appendChild(input);
    label.appendChild(span);
    choicesForm.appendChild(label);
  });

  nextBtn.textContent = currentIndex === total - 1 ? 'Finish' : 'Next';
}



function pickRandomItems(items, count) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, Math.min(count, shuffled.length));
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


function ensureJavaTopic(topicMap) {
  const normalized = new Map(topicMap);
  GUARANTEED_TOPIC_FALLBACKS.forEach((topic) => {
    if (!normalized.has(topic)) {
      normalized.set(topic, getTopicPracticeQuestions(topic));
    }
  });

  [...normalized.keys()].forEach((topic) => {
    normalized.set(topic, completeQuestionSet(topic, normalized.get(topic) || [], totalQuestions));
  });

  return normalized;
}

function buildTopicMap(){return new Map(bankTopics);}

function renderFlashcardTopic(topicMap, topic) {
  if (!flashcardList) return;

  flashcardList.querySelectorAll('details').forEach((item) => item.remove());

  const selectedTopic = topic && topicMap.has(topic) ? topic : topicMap.keys().next().value;
  const selectedQuestions = getPreparedTopicQuestions(selectedTopic);
  currentFlashcardTopic = selectedTopic;
  currentFlashcardQuestions = selectedQuestions;
  currentFlashcardIndex = 0;

  if (flashcardTopicCount) {
    flashcardTopicCount.textContent = `Showing ${selectedQuestions.length} prep flashcards for "${selectedTopic}". These match the quiz questions currently loaded.`;
  }

  renderCurrentFlashcard();
  const first=questionLinks.get(selectedQuestions[0]?.__studyId);window.dispatchEvent(new CustomEvent('academy-topic-ready',{detail:{topic:selectedTopic,concept:first?.concept}}));
}

function renderCurrentFlashcard() {
  if (!flashcardCard) return;

  flashcardCard.innerHTML = '';
  const total = currentFlashcardQuestions.length;

  if (!total) {
    if (flashcardCarousel) flashcardCarousel.classList.add('hidden');
    if (flashcardPosition) flashcardPosition.textContent = '';
    if (flashcardPrevBtn) flashcardPrevBtn.disabled = true;
    if (flashcardNextBtn) flashcardNextBtn.disabled = true;
    return;
  }

  if (flashcardCarousel) flashcardCarousel.classList.remove('hidden');
  currentFlashcardIndex = Math.max(0, Math.min(currentFlashcardIndex, total - 1));

  const question = currentFlashcardQuestions[currentFlashcardIndex];
  const display = getQuestionDisplayParts(question);
  const correctChoice = getCorrectChoice(question);

  const heading = document.createElement('h4');
  heading.className = 'flashcard-question';
  if (question.aiGenerated) {
    const badge = document.createElement('span');
    badge.className = 'ai-badge';
    badge.textContent = '✨ AI';
    heading.appendChild(badge);
  }
  heading.appendChild(document.createTextNode(`${currentFlashcardIndex + 1}. ${display.prompt || question.question}`));

  const answer = document.createElement('details');
  const reveal=document.createElement('summary');reveal.textContent='Explain this answer';answer.append(reveal);
  answer.className = 'flashcard-answer';

  const answerLine = document.createElement('p');
  answerLine.className = 'flashcard-answer-line';
  answerLine.textContent = `Answer: ${correctChoice || 'Review this concept'}`;

  const explanation = document.createElement('p');
  explanation.className = 'flashcard-overview';
  explanation.textContent = buildFlashcardExplanation(question, currentFlashcardTopic);

  flashcardCard.appendChild(heading);
  if (display.code) {
    const code = document.createElement('pre');
    code.className = 'flashcard-code';
    code.textContent = display.code;
    flashcardCard.appendChild(code);
  }
  answer.appendChild(answerLine);
  answer.appendChild(explanation);
  flashcardCard.appendChild(answer);
  // Public reviews hand off to enrolled feedback; no feedback data is public.
  if(currentFlashcardTopic==='Playwright'){
    const feedback=document.createElement('section');feedback.className='flashcard-answer';feedback.setAttribute('aria-label','Share your feedback');
    const title=document.createElement('h4');title.textContent='Share your feedback';
    const privacy=document.createElement('p');privacy.textContent='Sign in to the Academy to share Helpful, Not helpful or a comment privately with your instructor.';
    const link=document.createElement('a');link.textContent='Sign in to share feedback →';
    const destination=new URL('https://lab.kfk-786.com/academy/index.html');destination.searchParams.set('topic','Playwright');destination.searchParams.set('studyItem','q-'+question.__studyId);destination.searchParams.set('returnBank',topicBankIds.get(currentFlashcardTopic));destination.hash='study-guide';link.href=destination.href;
    feedback.append(title,privacy,link);flashcardCard.append(feedback);
  }

  const metadata=questionLinks.get(question.__studyId);
  if(metadata){const lesson=document.createElement('a');lesson.className='study-lesson-link';lesson.textContent='Open this exact lesson concept →';const url=new URL('topic-lessons.html',location.href);url.searchParams.set('returnTopic',currentFlashcardTopic);url.searchParams.set('studyItem',metadata.id);url.searchParams.set('returnBank',topicBankIds.get(currentFlashcardTopic));url.hash=metadata.concept;lesson.href=url.href;flashcardCard.append(lesson);}


  if (flashcardPosition) {
    flashcardPosition.textContent = `Card ${currentFlashcardIndex + 1} of ${total}`;
  }
  if (flashcardPrevBtn) flashcardPrevBtn.disabled = total <= 1;
  if (flashcardNextBtn) flashcardNextBtn.disabled = total <= 1;
}

function moveFlashcard(direction) {
  if (!currentFlashcardQuestions.length) return;
  const total = currentFlashcardQuestions.length;
  currentFlashcardIndex = (currentFlashcardIndex + direction + total) % total;
  renderCurrentFlashcard();
}

function renderFlashcardList() {
  if (!flashcardList || !flashcardTopicSelect) return;

  const topicMap = buildTopicMap();

  if (!topicMap.size) {
    availableTopics = new Map([['Java', getJavaW3PracticeQuestions()]]);
    populateQuizTopicDropdown(availableTopics);
    if (flashcardTopicSelect) flashcardTopicSelect.innerHTML = '<option value="Java">Java</option>';
    renderEmptyFlashcardState('No study-guide questions loaded. Showing Java practice fallback.');
    return;
  }

  availableTopics = topicMap;
  populateQuizTopicDropdown(topicMap);

  flashcardTopicSelect.innerHTML = '';
  [...topicMap.keys()].forEach((topic) => {
    const option = document.createElement('option');
    option.value = topic;
    option.textContent = topic;
    flashcardTopicSelect.appendChild(option);
  });

  flashcardTopicSelect.onchange = () => {
    const selectedTopic = flashcardTopicSelect.value;
    if (quizTopicSelect && [...quizTopicSelect.options].some((option) => option.value === selectedTopic)) {
      quizTopicSelect.value = selectedTopic;
      syncJavaPracticeLab();
    }
    renderFlashcardTopic(topicMap, selectedTopic);
  };

  const selectedTopic = quizTopicSelect?.value || flashcardTopicSelect.value;
  if (selectedTopic && topicMap.has(selectedTopic)) {
    flashcardTopicSelect.value = selectedTopic;
  }

  renderFlashcardTopic(topicMap, flashcardTopicSelect.value);
}

flashcardPrevBtn?.addEventListener('click', () => moveFlashcard(-1));
flashcardNextBtn?.addEventListener('click', () => moveFlashcard(1));


function startTimer() {
  timeRemaining = getQuizDurationSeconds();
  updateTimer();
  timer = setInterval(() => {
    timeRemaining -= 1;
    updateTimer();

    if (timeRemaining <= 0) {
      finishQuiz('timed-out');
    }
  }, 1000);
}

function updateTimer() {
  const minutes = String(Math.floor(timeRemaining / 60)).padStart(2, '0');
  const seconds = String(timeRemaining % 60).padStart(2, '0');
  timerDisplay.textContent = `${minutes}:${seconds}`;
}

function finishQuiz(completionReason = 'submitted') {
  if (quizFinished) return;
  quizFinished = true;
  // A checked answer at timeout is part of the attempt even without Next.
  const checked = choicesForm.querySelector('input[name="choice"]:checked');
  if (completionReason === 'timed-out' && checked && currentIndex < selectedQuizQuestions.length) {
    quizAttemptSession.select(currentIndex, Number(checked.value));
  }
  const attempt = quizAttemptSession.finish(completionReason);
  score = attempt.score;
  clearInterval(timer);
  disableCopyPasteBlocking();
  document.body.classList.remove('quiz-active');
  quizScreen.classList.add('hidden');
  resultScreen.classList.remove('hidden');

  const {total, percent} = attempt;

  resultSummary.textContent = studentName+', your quiz is complete. Open the results board to review your progress.';
  document.querySelector('#attempt-save-status')?.remove();
  const attemptStatus = document.createElement('p');
  attemptStatus.id = 'attempt-save-status';
  attemptStatus.setAttribute('role', 'status');
  resultSummary.after(attemptStatus);
  const completedSession = quizAttemptSession;
  async function persistAttempt() {
    attemptStatus.textContent = 'Saving your questions and answers privately for the instructor…';
    try {
      await completedSession.save(saveQuizAttemptToFirestore);
      attemptStatus.textContent = `Questions and answers saved privately for the instructor.`;
    } catch (error) {
      if (error.code === 'capture-not-enabled') {
        attemptStatus.textContent = 'Instructor answer capture is unavailable. The class board has its own save status below.';
        return;
      }
      attemptStatus.textContent = 'Your detailed answers have not been confirmed saved. Keep this page open and retry. ';
      const retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = 'Retry saving answers';
      retry.addEventListener('click', persistAttempt, {once:true});
      attemptStatus.append(retry);
    }
  }
  persistAttempt();

  // New class records stay behind course authentication. No new raw public score summary.
  const frozenBankId=activeBankId;
  const status=document.createElement('p');status.setAttribute('role','status');attemptStatus.after(status);
  const board=document.createElement('a');board.className='study-lesson-link';board.textContent='Open class results board →';board.href='https://lab.kfk-786.com/academy/results-board.html';status.after(board);
  async function saveClassResult(){
   if(location.origin!=='https://lab.kfk-786.com'&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost'){
    const view=resultView(attempt);status.textContent='Your result: '+view.status+('percent'in view?' · '+view.percent+'%':'')+(view.missed?' · Missed: '+(view.missed.join(', ')||'none')+' · Unanswered: '+(view.unanswered.join(', ')||'none'):'')+'. Sign in to the enrolled Academy for the shared class board.';return;
   }
   status.textContent='Saving to the enrolled class board…';
   try {const response=await fetch('./class-results.json',{method:'POST',headers:{'Content-Type':'application/json','X-Academy-Results':'1'},body:JSON.stringify({attempt,bankId:frozenBankId})});const data=await response.json();if(!response.ok)throw Error(data.error||'Save unavailable');status.textContent='Class board saved · Attempt '+data.row.attemptNumber+'. Unlimited practice attempts.';board.href='results-board.html#'+attempt.attemptId;}
   catch{status.textContent='Class board save is not confirmed. Keep this page open. ';const retry=document.createElement('button');retry.type='button';retry.textContent='Retry class board save';retry.onclick=saveClassResult;status.append(retry);}
  }
  saveClassResult();
}

function resetState() {
  clearInterval(timer);
  quizFinished = false;
  quizAttemptSession = null;
  currentIndex = 0;
  score = 0;
  timeRemaining = getQuizDurationSeconds();
  disableCopyPasteBlocking();
  document.body.classList.remove('quiz-active');
}

