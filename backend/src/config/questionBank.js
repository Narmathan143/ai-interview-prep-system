/**
 * Predefined role- and difficulty-mapped interview question bank.
 * Used when running in local/offline mode without external paid AI APIs.
 */

const QUESTION_BANK = [
  // ==================== FULL-STACK DEVELOPER ====================
  {
    roleSlug: 'full-stack-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'REST APIs & HTTP',
    prompt: 'Explain the difference between HTTP GET, POST, PUT, and DELETE methods in a RESTful web application.',
    expectedKeyPoints: [
      'GET retrieves data without modifying server state',
      'POST creates new resources and sends data in the request body',
      'PUT replaces or updates an existing resource idempotently',
      'DELETE removes a specified resource and returns an appropriate status code',
    ],
    keywords: ['get', 'post', 'put', 'delete', 'idempotent', 'resource', 'status', 'body', 'rest', 'http'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'In RESTful APIs, GET is used to safely read resources without side effects, POST creates new resources using the request body, PUT updates or replaces an existing resource idempotently, and DELETE removes a resource while returning clear HTTP status codes like 200, 201, 204, or 404.',
  },
  {
    roleSlug: 'full-stack-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'HTML/CSS & JavaScript',
    prompt: 'What is the Document Object Model (DOM), and how does JavaScript interact with it to build dynamic web pages?',
    expectedKeyPoints: [
      'DOM represents the HTML page as a tree of nodes',
      'JavaScript selects elements using methods like querySelector or getElementById',
      'Event listeners respond to user actions like clicks and form submissions',
      'Modifying DOM text, classes, or attributes updates the UI without a full page reload',
    ],
    keywords: ['dom', 'tree', 'node', 'queryselector', 'event', 'listener', 'element', 'dynamic', 'reload', 'javascript'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'The DOM is a tree-structured representation of an HTML document in memory. JavaScript interacts with it by selecting nodes with querySelector or getElementById, attaching event listeners for clicks or inputs, and updating content, attributes, or CSS classes dynamically without reloading the page.',
  },
  {
    roleSlug: 'full-stack-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Authentication & Security',
    prompt: 'How does JWT authentication work between a frontend client and a Node.js Express backend, and what security practices should you follow?',
    expectedKeyPoints: [
      'Server verifies credentials with bcrypt and signs a JWT using a secret key',
      'Client sends the token in the Authorization Bearer header on protected requests',
      'Middleware verifies the token signature and expiration before granting access',
      'Use HTTPS, short token lifetimes, strong secrets in environment variables, and never expose secrets in frontend code',
    ],
    keywords: ['jwt', 'bcrypt', 'bearer', 'header', 'secret', 'middleware', 'verify', 'expiration', 'https', 'stateless'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'After verifying the user password with bcrypt, the Express backend signs a JWT containing minimal claims like user ID and role using a server-side secret. The frontend sends it in the Authorization Bearer header, and auth middleware validates the signature and expiry on each protected route. Best practices include HTTPS, short expirations, keeping secrets in environment variables, and never storing sensitive data in the token payload.',
  },
  {
    roleSlug: 'full-stack-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Async JavaScript & Node.js',
    prompt: 'Compare callbacks, Promises, and async/await in JavaScript. How do you handle errors properly with async/await?',
    expectedKeyPoints: [
      'Callbacks can lead to deeply nested callback hell',
      'Promises represent pending, fulfilled, or rejected async operations with chaining',
      'async/await is syntactic sugar over Promises that improves readability',
      'Errors are caught using try/catch blocks and forwarded to centralized Express error middleware',
    ],
    keywords: ['callback', 'promise', 'async', 'await', 'try', 'catch', 'reject', 'resolve', 'error', 'middleware'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'Callbacks handle asynchronous results but quickly become hard to read when nested. Promises solve this with clean .then() and .catch() chaining, while async/await builds on Promises to make asynchronous code look sequential. With async/await, you wrap awaited calls in try/catch blocks and pass errors to next(err) in Express for centralized error handling.',
  },
  {
    roleSlug: 'full-stack-developer',
    difficulty: 'hard',
    category: 'system_design',
    topic: 'Multi-Client Architecture',
    prompt: 'How would you design a single Node.js and MongoDB backend to serve both a Web application and a native Android app reliably?',
    expectedKeyPoints: [
      'Design stateless versioned REST JSON APIs with consistent response and error schemas',
      'Use Bearer JWT authentication instead of browser-only cookies',
      'Configure CORS for web origins while permitting mobile requests without Origin headers',
      'Add input validation, rate limiting, database indexes, and centralized error handling',
    ],
    keywords: ['stateless', 'rest', 'json', 'jwt', 'cors', 'validation', 'rate limit', 'index', 'schema', 'android'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'I would expose stateless JSON REST APIs with a uniform success/error contract and Bearer JWT authentication so both Web fetch and Android Retrofit clients work identically. CORS would whitelist web origins while allowing mobile clients without an Origin header, backed by input validation, rate limiting, MongoDB indexing, and environment-based configuration.',
  },
  {
    roleSlug: 'full-stack-developer',
    difficulty: 'medium',
    category: 'behavioral',
    topic: 'Debugging & Ownership',
    prompt: 'Describe a difficult full-stack bug you encountered in a project. How did you diagnose the root cause and prevent it from happening again?',
    expectedKeyPoints: [
      'Clearly explain the symptom and impact on users',
      'Describe systematic debugging across frontend network tab, server logs, and database',
      'State the exact root cause and fix implemented',
      'Mention preventive steps like validation, logging, or automated tests',
    ],
    keywords: ['bug', 'debug', 'root cause', 'logs', 'network', 'fix', 'test', 'validation', 'result', 'project'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'In a web project, users intermittently failed to save forms. By checking browser DevTools network payloads and Express server logs, I traced it to unvalidated optional fields causing a Mongoose cast error. I added request validation middleware, returned clear 400 validation errors, and wrote automated tests to prevent regressions.',
  },

  // ==================== BACKEND DEVELOPER ====================
  {
    roleSlug: 'backend-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Express Middleware',
    prompt: 'What is middleware in Express.js, and how does the execution order of middleware affect request processing?',
    expectedKeyPoints: [
      'Middleware functions have access to req, res, and next',
      'They run sequentially in the exact order registered with app.use or route handlers',
      'Common uses include authentication, logging, CORS, body parsing, and validation',
      'Error-handling middleware takes four arguments (err, req, res, next) and is mounted last',
    ],
    keywords: ['middleware', 'req', 'res', 'next', 'order', 'auth', 'validation', 'error', 'express', 'pipeline'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Middleware in Express.js is a function that receives req, res, and next to inspect or transform requests and responses. Middleware executes strictly in registration order—security, CORS, and body parsers run first, followed by auth and validation, route controllers, and finally four-argument error-handling middleware.',
  },
  {
    roleSlug: 'backend-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'MongoDB Schema & Indexing',
    prompt: 'How do MongoDB indexes improve query performance, and what trade-offs should you consider when adding indexes?',
    expectedKeyPoints: [
      'Indexes use B-tree structures to avoid full collection scans',
      'Compound indexes speed up multi-field filters and sorting using prefix order',
      'Trade-offs include extra RAM/disk storage and slower write operations',
      'Analyze query plans with explain() to index frequent query patterns only',
    ],
    keywords: ['index', 'b-tree', 'collection scan', 'compound', 'write', 'memory', 'storage', 'explain', 'query', 'mongodb'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'MongoDB indexes use B-tree data structures so queries locate documents directly instead of performing full collection scans. Compound indexes accelerate filtered and sorted queries, such as user history sorted by date. However, every index consumes memory and slows down inserts and updates, so you should index only high-frequency query paths verified with explain().',
  },
  {
    roleSlug: 'backend-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'API Security',
    prompt: 'What are the most important security measures when building a production Node.js REST API?',
    expectedKeyPoints: [
      'Hash passwords with bcrypt and validate tokens securely',
      'Validate and sanitize all user input to prevent injection attacks',
      'Apply rate limiting, Helmet security headers, and strict CORS policies',
      'Keep secrets in environment variables and avoid leaking stack traces in production',
    ],
    keywords: ['bcrypt', 'validation', 'sanitize', 'injection', 'rate limit', 'helmet', 'cors', 'env', 'secret', 'security'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'A production Node.js API should hash passwords with bcrypt, enforce JWT validation on protected routes, validate all incoming payloads to block injection, configure Helmet headers and strict CORS, apply rate limiting against brute-force requests, keep all credentials in environment variables, and return sanitized error responses without stack traces.',
  },
  {
    roleSlug: 'backend-developer',
    difficulty: 'hard',
    category: 'system_design',
    topic: 'Scalability & Caching',
    prompt: 'Your backend API is experiencing high database read latency under peak load. How would you diagnose and optimize it?',
    expectedKeyPoints: [
      'Measure slow queries using database profiling and APM/latency logs',
      'Add or refine indexes, use pagination, and project only required fields',
      'Introduce read-through caching (e.g., Redis) with clear TTL and invalidation strategy',
      'Configure connection pooling and horizontal scaling behind a load balancer',
    ],
    keywords: ['latency', 'index', 'pagination', 'cache', 'redis', 'ttl', 'invalidation', 'pool', 'scale', 'profile'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'First I would profile slow endpoints and inspect database query execution plans. Next I would add missing compound indexes, enforce pagination and field projection, tune Mongoose connection pooling, and cache frequently read, rarely changing data in Redis with sensible TTLs and invalidation rules before scaling stateless API instances horizontally.',
  },
  {
    roleSlug: 'backend-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'HTTP Status Codes',
    prompt: 'When should a backend API return HTTP status codes 200, 201, 400, 401, 403, 404, 409, and 500?',
    expectedKeyPoints: [
      '200 OK for successful reads/updates and 201 Created for new resource creation',
      '400 for validation/client payload errors and 404 when a resource does not exist',
      '401 for missing/invalid authentication and 403 for insufficient authorization permissions',
      '409 for conflicts like duplicate email and 500 for unexpected server errors',
    ],
    keywords: ['200', '201', '400', '401', '403', '404', '409', '500', 'authentication', 'authorization'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Use 200 for successful requests, 201 when creating a resource, 400 for invalid input, 401 when the user is unauthenticated, 403 when authenticated but forbidden, 404 when a resource is not found, 409 for conflicts such as duplicate registration emails, and 500 for unexpected server failures.',
  },

  // ==================== FRONTEND DEVELOPER ====================
  {
    roleSlug: 'frontend-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Responsive Design',
    prompt: 'How do Flexbox and CSS Grid differ, and how do you build a responsive layout that works smoothly on both mobile and desktop?',
    expectedKeyPoints: [
      'Flexbox is one-dimensional (row or column) while CSS Grid is two-dimensional',
      'Use a mobile-first approach with fluid units like %, rem, fr, and clamp()',
      'Apply CSS media queries for breakpoints and ensure accessible touch targets',
      'Include the viewport meta tag and test across different screen widths',
    ],
    keywords: ['flexbox', 'grid', 'responsive', 'media query', 'mobile', 'viewport', 'breakpoint', 'layout', 'rem', 'column'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Flexbox excels at one-dimensional alignment along a row or column, whereas CSS Grid handles two-dimensional layouts with rows and columns simultaneously. For responsive design, I use the viewport meta tag, mobile-first styling, fluid sizing with rem/fr, and clean media query breakpoints so navigation, cards, and forms adapt cleanly from phones to desktops.',
  },
  {
    roleSlug: 'frontend-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Browser APIs & Fetch',
    prompt: 'How do you handle API calls with the Fetch API in JavaScript, including loading states, HTTP error responses, and authentication headers?',
    expectedKeyPoints: [
      'Pass Authorization Bearer token and Content-Type JSON headers in fetch options',
      'Check response.ok because fetch only rejects on network failures, not 4xx/5xx statuses',
      'Manage loading, empty, and user-friendly error states in the UI',
      'Handle 401 token expiry by clearing session state and redirecting to login',
    ],
    keywords: ['fetch', 'response.ok', 'header', 'authorization', 'loading', 'error', '401', 'json', 'async', 'token'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'I wrap fetch in a reusable API client that attaches Content-Type and Bearer JWT headers, checks response.ok because fetch does not automatically throw on 4xx/5xx responses, parses error JSON for user-friendly feedback, shows loading states during requests, and redirects to login when receiving a 401 expired session response.',
  },
  {
    roleSlug: 'frontend-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Event Handling & Performance',
    prompt: 'Explain event delegation, debouncing, and throttling in JavaScript with practical frontend examples.',
    expectedKeyPoints: [
      'Event delegation attaches one listener to a parent element using event bubbling',
      'Debouncing delays execution until input pauses, ideal for search boxes',
      'Throttling limits execution frequency, ideal for scroll or resize listeners',
      'All three reduce memory usage and improve UI responsiveness',
    ],
    keywords: ['delegation', 'bubbling', 'debounce', 'throttle', 'scroll', 'search', 'performance', 'listener', 'memory', 'dom'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'Event delegation places a single listener on a parent container and relies on event bubbling to handle dynamically created child items efficiently. Debouncing waits until user activity stops before firing—useful for search inputs—while throttling caps how often a handler runs during continuous events like scrolling or resizing.',
  },
  {
    roleSlug: 'frontend-developer',
    difficulty: 'hard',
    category: 'technical',
    topic: 'Web Accessibility & Browser Compatibility',
    prompt: 'How do you handle progressive enhancement and accessibility when using modern browser APIs like Web Speech API?',
    expectedKeyPoints: [
      'Use feature detection (checking window.speechSynthesis or SpeechRecognition) before calling APIs',
      'Provide a complete manual fallback when a browser lacks support or microphone permission is denied',
      'Use semantic HTML, ARIA live regions, labels, and keyboard navigation',
      'Give clear visual status feedback for active listening, speaking, and errors',
    ],
    keywords: ['feature detection', 'fallback', 'speech', 'accessibility', 'aria', 'semantic', 'keyboard', 'permission', 'browser', 'progressive'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'Always use runtime feature detection rather than browser sniffing—check for speechSynthesis and SpeechRecognition before enabling voice controls. If unsupported or if microphone access is denied, gracefully fall back to manual text input with a clear notice, while keeping forms semantic, keyboard-accessible, and announced via ARIA live regions.',
  },
  {
    roleSlug: 'frontend-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'JavaScript Fundamentals',
    prompt: 'What are the differences between var, let, and const in JavaScript, and what is a closure?',
    expectedKeyPoints: [
      'var is function-scoped and hoisted with undefined; let and const are block-scoped',
      'const prevents variable reassignment, though object/array contents remain mutable',
      'A closure is a function that retains access to its outer lexical scope even after the outer function finishes',
      'Closures are commonly used for encapsulation, state management, and event handlers',
    ],
    keywords: ['var', 'let', 'const', 'block', 'scope', 'hoisting', 'closure', 'lexical', 'encapsulation', 'reassign'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'var is function-scoped and hoisted, while let and const are block-scoped and stay in the temporal dead zone until declared; const disallows reassignment. A closure occurs when an inner function remembers variables from its outer lexical scope after the outer function returns, enabling private state and clean callbacks.',
  },

  // ==================== ANDROID DEVELOPER ====================
  {
    roleSlug: 'android-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Activity & Fragment Lifecycle',
    prompt: 'Explain the Android Activity lifecycle methods and how you prevent data loss during configuration changes like screen rotation.',
    expectedKeyPoints: [
      'Core callbacks: onCreate, onStart, onResume, onPause, onStop, and onDestroy',
      'Screen rotation destroys and recreates the Activity by default',
      'Use ViewModel to preserve UI state across configuration changes',
      'Use SavedStateHandle or onSaveInstanceState for process death recovery',
    ],
    keywords: ['oncreate', 'onresume', 'onpause', 'onstop', 'ondestroy', 'viewmodel', 'rotation', 'lifecycle', 'state', 'configuration'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'An Android Activity moves through onCreate, onStart, onResume, onPause, onStop, and onDestroy. Because screen rotation recreates the Activity, you store UI state in a Jetpack ViewModel so data survives configuration changes, and use SavedStateHandle for lightweight state needed across process death.',
  },
  {
    roleSlug: 'android-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Kotlin Coroutines & Retrofit',
    prompt: 'How do Kotlin Coroutines and Retrofit work together to call a REST API without blocking the Android main UI thread?',
    expectedKeyPoints: [
      'Define suspend functions in the Retrofit API interface',
      'Launch network calls in viewModelScope to tie them to the ViewModel lifecycle',
      'Dispatchers.IO handles network/disk work while Dispatchers.Main updates the UI',
      'Use try/catch or Result wrappers to handle HTTP errors and timeouts gracefully',
    ],
    keywords: ['coroutines', 'retrofit', 'suspend', 'viewmodelscope', 'dispatchers', 'main', 'io', 'thread', 'error', 'async'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'Retrofit supports suspend functions natively, allowing API calls to be launched inside viewModelScope without blocking the main thread. Network I/O runs safely off the UI thread while responses return on Dispatchers.Main to update LiveData or StateFlow, wrapped in structured error handling for network or HTTP failures.',
  },
  {
    roleSlug: 'android-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'MVVM Architecture',
    prompt: 'Explain MVVM architecture in Android and how a Repository layer helps connect to a shared Node.js backend.',
    expectedKeyPoints: [
      'Model holds data/repository logic, View renders UI, ViewModel exposes observable UI state',
      'Repository abstracts remote Retrofit APIs and local Room caching behind a single source of truth',
      'Decouples UI from network implementation and improves unit testability',
      'Supports sharing the same JWT Bearer token flow via OkHttp interceptors',
    ],
    keywords: ['mvvm', 'viewmodel', 'repository', 'room', 'retrofit', 'interceptor', 'stateflow', 'livedata', 'testable', 'architecture'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'In MVVM, the View observes StateFlow or LiveData from the ViewModel, which delegates data operations to a Repository. The Repository coordinates Retrofit calls (with an OkHttp JWT interceptor) and optional Room local storage, keeping UI classes clean and making business logic easy to unit test.',
  },
  {
    roleSlug: 'android-developer',
    difficulty: 'hard',
    category: 'technical',
    topic: 'Permissions & Voice Audio',
    prompt: 'How do you securely handle runtime microphone permissions and audio recording or speech recognition in a Kotlin Android app?',
    expectedKeyPoints: [
      'Declare RECORD_AUDIO in AndroidManifest and request runtime permission using ActivityResultContracts',
      'Show clear rationale and fallback to text input if permission is denied',
      'Release SpeechRecognizer or MediaRecorder resources in lifecycle callbacks to prevent leaks',
      'Transmit tokens and audio over HTTPS with proper error handling',
    ],
    keywords: ['permission', 'record_audio', 'manifest', 'speechrecognizer', 'mediarecorder', 'lifecycle', 'release', 'fallback', 'https', 'kotlin'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'Declare RECORD_AUDIO in the manifest and request it at runtime via ActivityResultContracts.RequestPermission, explaining why it is needed and offering manual text input if denied. Always release SpeechRecognizer or MediaRecorder resources in onStop/onDestroy to avoid leaks and send transcripts or audio over HTTPS with Bearer JWT.',
  },
  {
    roleSlug: 'android-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Kotlin Null Safety',
    prompt: 'How does Kotlin handle null safety, and when should you use safe calls (?.), the Elvis operator (?:), and let?',
    expectedKeyPoints: [
      'Kotlin distinguishes nullable (String?) and non-nullable (String) types at compile time',
      'Safe call (?.) invokes a method or property only if the receiver is non-null',
      'Elvis operator (?:) supplies a default value when an expression evaluates to null',
      'Avoid the !! operator because it can throw NullPointerException at runtime',
    ],
    keywords: ['null', 'nullable', 'safe call', 'elvis', 'let', 'compile', 'nullpointerexception', 'kotlin', 'default', 'operator'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Kotlin enforces null safety in the type system by separating non-nullable and nullable types. Use ?. for safe access, ?: to provide fallback values, and ?.let {} to execute a block only when non-null, while avoiding !! so you prevent runtime NullPointerExceptions.',
  },

  // ==================== JAVA DEVELOPER ====================
  {
    roleSlug: 'java-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'OOP Principles',
    prompt: 'Explain the four core principles of Object-Oriented Programming in Java with a brief practical example of each.',
    expectedKeyPoints: [
      'Encapsulation hides internal state using private fields and controlled getters/setters',
      'Inheritance allows subclasses to reuse and extend parent class behavior',
      'Polymorphism lets one interface or parent reference invoke overridden implementations',
      'Abstraction exposes essential behavior via interfaces or abstract classes while hiding details',
    ],
    keywords: ['encapsulation', 'inheritance', 'polymorphism', 'abstraction', 'private', 'override', 'interface', 'abstract', 'class', 'oop'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Encapsulation protects data with private fields and public methods, inheritance shares common logic across subclasses, polymorphism allows a single interface type to invoke different runtime implementations via overriding, and abstraction hides implementation details behind interfaces or abstract classes.',
  },
  {
    roleSlug: 'java-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Java Collections',
    prompt: 'How does HashMap work internally in Java, and why must equals() and hashCode() be overridden together?',
    expectedKeyPoints: [
      'HashMap computes key hashCode to pick a bucket index in an internal array',
      'Collisions are stored in linked lists and converted to balanced red-black trees in Java 8+',
      'Equal objects must produce the same hashCode so lookups find the right bucket',
      'Average O(1) lookup and insert complexity, resizing when load factor threshold is exceeded',
    ],
    keywords: ['hashmap', 'hashcode', 'equals', 'bucket', 'collision', 'tree', 'load factor', 'o(1)', 'resize', 'key'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'HashMap hashes each key to map it to a bucket array index, resolving collisions with linked lists that treeify into red-black trees when crowded. Overriding equals() without hashCode() breaks the contract because two equal keys could land in different buckets, causing get() to return null.',
  },
  {
    roleSlug: 'java-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Exceptions & Memory',
    prompt: 'What is the difference between checked and unchecked exceptions in Java, and how does try-with-resources help?',
    expectedKeyPoints: [
      'Checked exceptions (like IOException) are verified at compile time and must be caught or declared',
      'Unchecked exceptions (RuntimeException subclasses like NullPointerException) occur at runtime',
      'try-with-resources automatically closes AutoCloseable resources like streams and DB connections',
      'Prevents resource leaks even when exceptions are thrown',
    ],
    keywords: ['checked', 'unchecked', 'runtimeexception', 'compile', 'try-with-resources', 'autocloseable', 'leak', 'finally', 'catch', 'exception'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'Checked exceptions must be explicitly handled or declared with throws at compile time, while unchecked exceptions extend RuntimeException and usually signal programming errors. Using try-with-resources automatically closes AutoCloseable objects like files or JDBC connections, preventing resource leaks.',
  },
  {
    roleSlug: 'java-developer',
    difficulty: 'hard',
    category: 'technical',
    topic: 'Multithreading & Concurrency',
    prompt: 'How do you prevent race conditions and deadlocks in a multithreaded Java application?',
    expectedKeyPoints: [
      'Use thread-safe collections like ConcurrentHashMap or atomic variables',
      'Apply synchronized blocks or ReentrantLock on minimal critical sections',
      'Prevent deadlocks by acquiring multiple locks in a consistent global order and using tryLock timeouts',
      'Prefer ExecutorService thread pools over manually creating unbounded threads',
    ],
    keywords: ['race condition', 'deadlock', 'synchronized', 'lock', 'concurrenthashmap', 'atomic', 'executorservice', 'thread', 'order', 'critical'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'To avoid race conditions, protect shared mutable state with minimal synchronized blocks, ReentrantLock, atomic classes, or ConcurrentHashMap. Prevent deadlocks by acquiring locks in a consistent order or using tryLock with timeouts, and manage threads through ExecutorService pools.',
  },
  {
    roleSlug: 'java-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Strings & Immutability',
    prompt: 'Why is String immutable in Java, and when should you use StringBuilder instead of String concatenation?',
    expectedKeyPoints: [
      'Immutability enables the String pool for memory savings and makes Strings inherently thread-safe',
      'Immutable Strings are safe as HashMap keys and security parameters',
      'Repeated concatenation with + inside loops creates many temporary String objects',
      'StringBuilder is mutable and significantly faster for building strings in loops',
    ],
    keywords: ['immutable', 'string pool', 'thread-safe', 'hashmap', 'stringbuilder', 'loop', 'memory', 'concatenation', 'mutable', 'performance'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'String immutability allows safe caching in the String pool, guarantees thread safety, and keeps hash codes stable for HashMap keys. Because modifying a String creates new objects, use StringBuilder whenever concatenating strings inside loops to avoid unnecessary memory allocations.',
  },

  // ==================== PYTHON DEVELOPER ====================
  {
    roleSlug: 'python-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Data Structures',
    prompt: 'Compare Python lists, tuples, sets, and dictionaries, and explain when to use each.',
    expectedKeyPoints: [
      'Lists are ordered and mutable sequences; tuples are ordered and immutable',
      'Sets store unique unordered elements with average O(1) membership checks',
      'Dictionaries map unique hashable keys to values with average O(1) lookup',
      'Choose tuples for fixed records/dict keys, sets for deduplication, and dicts for key-value indexing',
    ],
    keywords: ['list', 'tuple', 'set', 'dictionary', 'mutable', 'immutable', 'unique', 'o(1)', 'hashable', 'key'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Lists are ordered mutable sequences, whereas tuples are immutable and safe as dictionary keys. Sets hold unique elements with fast O(1) membership testing, and dictionaries store key-value pairs for O(1) lookups.',
  },
  {
    roleSlug: 'python-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Generators & Decorators',
    prompt: 'What are decorators and generators in Python, and why are generators useful when processing large datasets?',
    expectedKeyPoints: [
      'Decorators wrap functions to add reusable cross-cutting logic like auth or logging',
      'Generators use yield to produce items lazily one at a time',
      'Lazy evaluation keeps memory usage low compared to loading entire lists into RAM',
      'Ideal for streaming large files or paginated API results',
    ],
    keywords: ['decorator', 'generator', 'yield', 'lazy', 'memory', 'stream', 'wrapper', 'logging', 'iterator', 'large'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'Decorators wrap functions to attach reusable behavior such as timing, caching, or authentication without modifying core function logic. Generators use yield to compute values lazily on demand, dramatically reducing memory usage when streaming large files or datasets.',
  },
  {
    roleSlug: 'python-developer',
    difficulty: 'hard',
    category: 'technical',
    topic: 'Concurrency & GIL',
    prompt: 'Explain the Python Global Interpreter Lock (GIL) and how you choose between threading, multiprocessing, and asyncio.',
    expectedKeyPoints: [
      'GIL allows only one thread to execute Python bytecode at a time in CPython',
      'Use threading or asyncio for I/O-bound workloads like HTTP calls and DB queries',
      'Use multiprocessing to run CPU-bound tasks in parallel across multiple CPU cores',
      'Explain trade-offs like process memory overhead vs lightweight async coroutines',
    ],
    keywords: ['gil', 'threading', 'multiprocessing', 'asyncio', 'io-bound', 'cpu-bound', 'cores', 'bytecode', 'coroutine', 'parallel'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'In CPython, the GIL permits only one thread to run Python bytecode at a time. Therefore, asyncio or threading works well for I/O-bound workloads that wait on network or disk, whereas multiprocessing spawns separate OS processes to achieve true parallelism for CPU-bound computations.',
  },
  {
    roleSlug: 'python-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Virtual Environments & Testing',
    prompt: 'Why are virtual environments important in Python projects, and how do you structure clean unit tests?',
    expectedKeyPoints: [
      'Virtual environments isolate project dependencies and prevent version conflicts',
      'Pin dependencies in requirements.txt or pyproject.toml for reproducible builds',
      'Use pytest or unittest with isolated test cases covering normal and edge inputs',
      'Mock external APIs or databases so unit tests remain fast and deterministic',
    ],
    keywords: ['venv', 'virtual environment', 'dependency', 'requirements', 'pytest', 'unittest', 'mock', 'edge case', 'isolated', 'reproducible'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Virtual environments isolate each project’s packages so upgrading a library in one project never breaks another. Combined with pinned requirements and pytest unit tests that mock external dependencies, projects stay reproducible and easy to verify.',
  },

  // ==================== DATA ANALYST ====================
  {
    roleSlug: 'data-analyst',
    difficulty: 'easy',
    category: 'technical',
    topic: 'SQL Joins',
    prompt: 'Explain the differences between INNER JOIN, LEFT JOIN, RIGHT JOIN, and FULL OUTER JOIN in SQL with a business example.',
    expectedKeyPoints: [
      'INNER JOIN returns only rows with matching keys in both tables',
      'LEFT JOIN keeps all rows from the left table and fills unmatched right columns with NULL',
      'RIGHT JOIN keeps all rows from the right table and fills unmatched left columns with NULL',
      'FULL OUTER JOIN combines all rows from both tables, matching where possible',
    ],
    keywords: ['inner join', 'left join', 'right join', 'full outer', 'null', 'matching', 'table', 'sql', 'orders', 'customers'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'INNER JOIN returns only matching records, such as customers who placed orders. LEFT JOIN returns every customer even if they have zero orders (showing NULL order fields), RIGHT JOIN preserves all right-table rows, and FULL OUTER JOIN returns all rows from both tables.',
  },
  {
    roleSlug: 'data-analyst',
    difficulty: 'medium',
    category: 'technical',
    topic: 'Data Cleaning',
    prompt: 'Walk through your process for cleaning a messy real-world dataset before building a report or dashboard.',
    expectedKeyPoints: [
      'Profile schema, row counts, null percentages, and value distributions first',
      'Handle missing values thoughtfully (drop, impute, or flag) based on business context',
      'Remove duplicates, standardize date/text formats, and validate outliers',
      'Document cleaning rules so results remain transparent and reproducible',
    ],
    keywords: ['missing', 'null', 'duplicate', 'outlier', 'format', 'impute', 'profile', 'clean', 'reproducible', 'validate'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'I start by profiling columns for missing values, duplicates, data types, and anomalies. Then I standardize dates and categories, remove exact duplicates, decide whether to impute or flag missing values based on domain impact, inspect outliers rather than blindly dropping them, and document every transformation.',
  },
  {
    roleSlug: 'data-analyst',
    difficulty: 'hard',
    category: 'problem_solving',
    topic: 'Metric Investigation',
    prompt: 'Weekly active users dropped by 18% suddenly on a dashboard. How would you investigate the root cause step by step?',
    expectedKeyPoints: [
      'Verify data pipeline health, tracking events, and SQL query correctness first',
      'Segment the drop by platform (web vs Android), geography, user cohort, and acquisition channel',
      'Check recent releases, outages, seasonality, or marketing changes',
      'Summarize findings with quantified impact and recommended next actions',
    ],
    keywords: ['pipeline', 'tracking', 'segment', 'cohort', 'platform', 'release', 'seasonality', 'root cause', 'metric', 'verify'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'First I verify that the drop is real and not a broken ETL job or missing analytics event. Next I slice the metric by platform, region, new vs returning users, and feature flow to isolate where the drop happened, cross-checking recent app releases or outages before presenting quantified findings and action items.',
  },
  {
    roleSlug: 'data-analyst',
    difficulty: 'medium',
    category: 'technical',
    topic: 'SQL Aggregations & Window Functions',
    prompt: 'What is the difference between GROUP BY and SQL window functions like ROW_NUMBER() or RANK()?',
    expectedKeyPoints: [
      'GROUP BY collapses multiple rows into one summary row per group',
      'Window functions calculate aggregates or rankings across partitions while preserving individual rows',
      'ROW_NUMBER assigns unique sequential numbers; RANK leaves gaps on ties',
      'Useful for top-N per category, running totals, and moving averages',
    ],
    keywords: ['group by', 'window', 'partition', 'row_number', 'rank', 'collapse', 'running total', 'top', 'over', 'sql'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'GROUP BY collapses rows into one aggregated row per group, while window functions with OVER(PARTITION BY ... ORDER BY ...) compute rankings or running totals without collapsing row-level detail. ROW_NUMBER gives unique positions, whereas RANK assigns identical ranks on ties.',
  },

  // ==================== QA & AUTOMATION ENGINEER ====================
  {
    roleSlug: 'qa-automation-engineer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Testing Pyramid',
    prompt: 'Explain the difference between unit testing, integration testing, and end-to-end (E2E) testing.',
    expectedKeyPoints: [
      'Unit tests verify small isolated functions quickly with mocked dependencies',
      'Integration tests verify interactions between modules, APIs, and databases',
      'End-to-end tests simulate full real user workflows across frontend and backend',
      'Maintain many fast unit tests and focused critical-path E2E tests for reliable CI',
    ],
    keywords: ['unit', 'integration', 'end-to-end', 'e2e', 'isolated', 'mock', 'workflow', 'api', 'pyramid', 'fast'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Unit tests validate individual functions in isolation, integration tests check how APIs, services, and databases work together, and end-to-end tests exercise complete user journeys through the UI. Following the testing pyramid keeps feedback fast and reliable.',
  },
  {
    roleSlug: 'qa-automation-engineer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'API Testing',
    prompt: 'How do you design comprehensive test cases for a REST API endpoint like student login or interview submission?',
    expectedKeyPoints: [
      'Test valid happy-path payloads and verify exact status codes and JSON response schemas',
      'Test boundary conditions, missing required fields, malformed JSON, and invalid IDs',
      'Test security scenarios: missing/expired JWT, unauthorized access to another user’s resource, and rate limits',
      'Verify database state changes and idempotency where applicable',
    ],
    keywords: ['status code', 'schema', 'boundary', 'validation', 'jwt', 'unauthorized', 'security', 'negative', 'payload', 'database'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'I test happy paths for status codes and response contracts, negative cases like missing fields and malformed JSON, security cases including invalid tokens and cross-user authorization checks, and boundary limits while verifying that MongoDB state updates accurately.',
  },
  {
    roleSlug: 'qa-automation-engineer',
    difficulty: 'hard',
    category: 'problem_solving',
    topic: 'Flaky Tests & CI',
    prompt: 'How do you diagnose and eliminate flaky automated UI tests in a CI/CD pipeline?',
    expectedKeyPoints: [
      'Replace hard-coded sleeps with explicit waits on deterministic UI or network states',
      'Isolate test data so parallel tests do not share or mutate the same records',
      'Use stable data-testid selectors instead of brittle CSS classes or text positions',
      'Capture screenshots, traces, and logs on failure to pinpoint root causes',
    ],
    keywords: ['flaky', 'wait', 'sleep', 'selector', 'testid', 'data', 'isolated', 'parallel', 'screenshot', 'ci'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'Flaky tests usually come from race conditions, shared mutable test data, or brittle selectors. I replace fixed sleeps with explicit waits on network/DOM states, isolate each test’s database records, use dedicated data-testid attributes, and attach failure logs and screenshots in CI.',
  },

  // ==================== WEB DEVELOPER ====================
  {
    roleSlug: 'web-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Semantic HTML & Accessibility',
    prompt: 'Why is semantic HTML important in web development, and how does it improve both accessibility and SEO?',
    expectedKeyPoints: [
      'Semantic tags like header, nav, main, article, and footer describe content meaning rather than appearance',
      'Screen readers and assistive technologies rely on semantic landmarks for keyboard navigation',
      'Search engines better index page hierarchy and primary content',
      'Improves code readability and maintainability for development teams',
    ],
    keywords: ['semantic', 'html', 'accessibility', 'screen reader', 'seo', 'header', 'main', 'nav', 'landmark', 'maintainability'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Semantic HTML elements such as header, nav, main, article, and footer communicate the structure and meaning of content. They allow screen readers to navigate landmarks easily, help search engines understand page hierarchy for better SEO, and make markup cleaner to maintain.',
  },
  {
    roleSlug: 'web-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'CORS & Browser Storage',
    prompt: 'Explain how CORS works in web browsers and compare localStorage, sessionStorage, and HTTP-only cookies.',
    expectedKeyPoints: [
      'CORS controls whether a web page on one origin can call an API on another origin via response headers',
      'localStorage persists across browser restarts; sessionStorage clears when the tab closes',
      'HTTP-only cookies cannot be read by JavaScript, reducing XSS token theft risk',
      'Never store secret API keys in browser storage or client-side code',
    ],
    keywords: ['cors', 'origin', 'header', 'localstorage', 'sessionstorage', 'cookie', 'httponly', 'xss', 'security', 'browser'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'CORS is a browser security mechanism where servers declare allowed origins via Access-Control-Allow-Origin headers. For client storage, localStorage persists across sessions, sessionStorage lasts only for the active tab, and HTTP-only cookies protect sensitive tokens from JavaScript XSS access.',
  },
  {
    roleSlug: 'web-developer',
    difficulty: 'hard',
    category: 'technical',
    topic: 'Web Performance Optimization',
    prompt: 'A web application loads slowly on mobile networks. What concrete steps would you take to measure and optimize its performance?',
    expectedKeyPoints: [
      'Audit with Lighthouse and DevTools Network/Performance panels to find bottlenecks',
      'Minimize and compress assets (gzip/brotli), lazy-load images, and defer non-critical scripts',
      'Reduce unnecessary API calls with pagination, caching headers, and debouncing',
      'Optimize layout shifts and render-blocking CSS for fast First Contentful Paint',
    ],
    keywords: ['lighthouse', 'compress', 'lazy-load', 'cache', 'bundle', 'minify', 'render-blocking', 'fcp', 'debounce', 'performance'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'I would profile the app with Chrome Lighthouse and the Network tab first, then optimize largest bottlenecks: compress and lazy-load images, minify and defer non-critical scripts, configure HTTP caching headers, paginate API payloads, and remove render-blocking CSS to improve First Contentful Paint on mobile connections.',
  },

  // ==================== DATABASE DEVELOPER ====================
  {
    roleSlug: 'database-developer',
    difficulty: 'easy',
    category: 'technical',
    topic: 'Normalization & Keys',
    prompt: 'Explain database normalization (1NF, 2NF, 3NF) and the role of primary keys and foreign keys in relational databases.',
    expectedKeyPoints: [
      'Normalization reduces data redundancy and prevents insert, update, and delete anomalies',
      '1NF enforces atomic columns, 2NF removes partial dependencies, 3NF removes transitive dependencies',
      'Primary keys uniquely identify each row and cannot be NULL',
      'Foreign keys enforce referential integrity between related tables',
    ],
    keywords: ['normalization', '1nf', '2nf', '3nf', 'redundancy', 'anomaly', 'primary key', 'foreign key', 'integrity', 'atomic'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'Normalization organizes relational tables to minimize duplication and update anomalies: 1NF ensures atomic values, 2NF removes partial key dependencies, and 3NF removes transitive dependencies. Primary keys uniquely identify rows while foreign keys enforce referential integrity across linked tables.',
  },
  {
    roleSlug: 'database-developer',
    difficulty: 'medium',
    category: 'technical',
    topic: 'ACID Transactions & Isolation',
    prompt: 'What are ACID properties in databases, and why are transactions critical in multi-user applications?',
    expectedKeyPoints: [
      'Atomicity ensures all operations in a transaction succeed together or roll back completely',
      'Consistency moves the database from one valid constraint-satisfying state to another',
      'Isolation prevents concurrent transactions from corrupting each other’s intermediate state',
      'Durability guarantees committed changes survive crashes or power failures',
    ],
    keywords: ['acid', 'atomicity', 'consistency', 'isolation', 'durability', 'rollback', 'commit', 'concurrent', 'transaction', 'crash'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'ACID stands for Atomicity, Consistency, Isolation, and Durability. Transactions guarantee that multi-step operations either commit fully or roll back on error, preserve schema rules, keep concurrent users from seeing partial dirty data, and persist safely after a server crash.',
  },
  {
    roleSlug: 'database-developer',
    difficulty: 'hard',
    category: 'technical',
    topic: 'SQL vs NoSQL & Indexing Strategy',
    prompt: 'How do you decide between a relational SQL database and a document database like MongoDB, and how do you optimize slow queries in MongoDB?',
    expectedKeyPoints: [
      'Use SQL when strict relational joins, complex multi-table transactions, and rigid schemas dominate',
      'Use MongoDB for flexible document models, hierarchical data, and horizontal scalability',
      'Inspect slow queries with explain() to eliminate COLLSCAN full collection scans',
      'Design compound indexes following equality-sort-range (ESR) order and use field projections',
    ],
    keywords: ['sql', 'nosql', 'mongodb', 'schema', 'join', 'document', 'explain', 'collscan', 'compound index', 'projection'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'Choose SQL when strict relational integrity and complex multi-table joins are central, and MongoDB when nested document flexibility and rapid schema evolution fit better. To tune slow MongoDB queries, inspect execution plans with explain(), eliminate collection scans using ESR-ordered compound indexes, paginate results, and project only required fields.',
  },

  // ==================== HR & BEHAVIORAL (GENERAL) ====================
  {
    roleSlug: 'hr-behavioral-general',
    difficulty: 'easy',
    category: 'hr',
    topic: 'Self Introduction',
    prompt: 'Tell me about yourself, your academic background, and why you are excited about this software engineering role.',
    expectedKeyPoints: [
      'Give a concise structured summary of education (e.g., MCA), core technical skills, and key projects',
      'Highlight one concrete project achievement with measurable outcome or architecture',
      'Connect your skills and career goals directly to the target role',
      'Keep tone confident, clear, and focused on professional strengths',
    ],
    keywords: ['mca', 'project', 'skills', 'experience', 'built', 'role', 'goal', 'technology', 'team', 'passionate'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'I am an MCA final-year student specializing in full-stack development with Node.js, JavaScript, MongoDB, and Kotlin. Recently I built an AI Interview Preparation System serving both Web and Android clients from a shared REST backend. I enjoy designing reliable user-facing applications and am excited to contribute my backend and problem-solving skills to your engineering team.',
  },
  {
    roleSlug: 'hr-behavioral-general',
    difficulty: 'easy',
    category: 'behavioral',
    topic: 'Strengths & Growth',
    prompt: 'What are your greatest strengths as a developer, and what is one area you are actively working to improve?',
    expectedKeyPoints: [
      'Name 1–2 genuine strengths supported by real project examples',
      'Choose a realistic, honest growth area rather than a cliché weakness',
      'Explain concrete steps you are taking to improve that area',
      'Demonstrate self-awareness and continuous learning mindset',
    ],
    keywords: ['strength', 'example', 'improve', 'learning', 'project', 'practice', 'feedback', 'growth', 'weakness', 'step'],
    suggestedTimeLimitSec: 120,
    sampleAnswer:
      'My strongest skill is breaking complex requirements into clean, modular backend APIs, which helped me build a shared REST architecture for Web and Android. One area I am actively improving is writing automated test suites earlier in development—I now add API tests alongside every new route to catch regressions early.',
  },
  {
    roleSlug: 'hr-behavioral-general',
    difficulty: 'medium',
    category: 'behavioral',
    topic: 'Teamwork & Conflict Resolution',
    prompt: 'Tell me about a time you disagreed with a teammate on a technical decision. How did you resolve it?',
    expectedKeyPoints: [
      'Follow the STAR format: Situation, Task, Action, and Result',
      'Listen respectfully to the teammate’s perspective and evaluate objective trade-offs',
      'Focus on data, prototyping, or project requirements rather than personal opinions',
      'Conclude with the agreed outcome and what you learned about collaboration',
    ],
    keywords: ['situation', 'task', 'action', 'result', 'team', 'disagreed', 'trade-off', 'prototype', 'agreed', 'collaborate'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'During a college project, a teammate wanted separate backends for web and mobile while I proposed one shared REST API. I listened to their concerns about mobile payload size, compared maintenance trade-offs on paper, and built a quick prototype showing shared JWT auth worked cleanly for both. We adopted the unified backend and cut our integration bugs in half.',
  },
  {
    roleSlug: 'hr-behavioral-general',
    difficulty: 'medium',
    category: 'behavioral',
    topic: 'Handling Deadlines & Pressure',
    prompt: 'Describe a situation where you faced a tight project deadline. How did you prioritize tasks and deliver quality work?',
    expectedKeyPoints: [
      'Explain the tight timeline and core deliverable clearly',
      'Describe how you prioritized must-have features over nice-to-have extras',
      'Mention proactive communication with mentors or teammates',
      'Share the successful delivery result and lessons learned',
    ],
    keywords: ['deadline', 'prioritize', 'mvp', 'communicate', 'milestone', 'deliver', 'quality', 'test', 'plan', 'result'],
    suggestedTimeLimitSec: 150,
    sampleAnswer:
      'Before a project milestone demo, we had three days left to finish authentication and reporting. I broke the work into core must-have tasks versus optional polish, communicated the plan to my team, focused first on end-to-end working flows with automated verification, and delivered a stable demo on time.',
  },
  {
    roleSlug: 'hr-behavioral-general',
    difficulty: 'hard',
    category: 'hr',
    topic: 'Leadership & Initiative',
    prompt: 'Tell me about a time you took ownership of a problem outside your assigned scope and made a measurable improvement.',
    expectedKeyPoints: [
      'Identify a clear gap or recurring team bottleneck you noticed proactively',
      'Explain the initiative and engineering steps you took to address it',
      'Quantify or concretely describe the positive outcome for the team or users',
      'Reflect on how you balanced ownership with team alignment',
    ],
    keywords: ['ownership', 'initiative', 'problem', 'solution', 'impact', 'improved', 'team', 'documentation', 'measurable', 'result'],
    suggestedTimeLimitSec: 180,
    sampleAnswer:
      'In our group project, frontend and backend developers kept losing time due to inconsistent API error formats and missing setup docs. Even though my task was database modeling, I proposed a standardized JSON error middleware and wrote a concise API README with examples. After adopting it, integration issues dropped sharply and onboarding new teammates took minutes instead of hours.',
  },
];

const findBankQuestionByPrompt = (prompt) => {
  const normalized = String(prompt || '').trim().toLowerCase();
  return QUESTION_BANK.find((q) => q.prompt.toLowerCase() === normalized) || null;
};

const matchesInterviewType = (questionCategory, interviewType) => {
  if (!interviewType || interviewType === 'mixed') return true;
  if (interviewType === 'technical') {
    return ['technical', 'system_design', 'problem_solving'].includes(questionCategory);
  }
  if (interviewType === 'behavioral') {
    return ['behavioral', 'hr'].includes(questionCategory);
  }
  if (interviewType === 'hr') {
    return ['hr', 'behavioral'].includes(questionCategory);
  }
  return true;
};

const selectPredefinedQuestions = ({
  jobRoleSlug,
  difficulty = 'medium',
  interviewType = 'mixed',
  count = 5,
}) => {
  const safeCount = Math.min(15, Math.max(1, Number.parseInt(count, 10) || 5));
  const normalizedRole = String(jobRoleSlug || '').trim().toLowerCase();
  const normalizedDiff = String(difficulty || 'medium').trim().toLowerCase();

  const buckets = [
    // Tier 1: Exact role + exact difficulty + matching interview type
    QUESTION_BANK.filter(
      (q) =>
        q.roleSlug === normalizedRole &&
        q.difficulty === normalizedDiff &&
        matchesInterviewType(q.category, interviewType)
    ),
    // Tier 2: Exact role + matching interview type (other difficulties)
    QUESTION_BANK.filter(
      (q) =>
        q.roleSlug === normalizedRole &&
        q.difficulty !== normalizedDiff &&
        matchesInterviewType(q.category, interviewType)
    ),
    // Tier 3: Exact role (any category)
    QUESTION_BANK.filter((q) => q.roleSlug === normalizedRole),
    // Tier 4: General HR/behavioral (great for mixed or behavioral completion)
    QUESTION_BANK.filter(
      (q) =>
        q.roleSlug === 'hr-behavioral-general' &&
        matchesInterviewType(q.category, interviewType)
    ),
    // Tier 5: Related engineering questions matching difficulty & interviewType
    QUESTION_BANK.filter(
      (q) =>
        q.roleSlug !== normalizedRole &&
        q.difficulty === normalizedDiff &&
        matchesInterviewType(q.category, interviewType)
    ),
    // Tier 6: Any remaining bank questions
    QUESTION_BANK,
  ];

  const selected = [];
  const seenPrompts = new Set();

  for (const bucket of buckets) {
    for (const item of bucket) {
      if (selected.length >= safeCount) break;
      const key = item.prompt.toLowerCase();
      if (seenPrompts.has(key)) continue;
      seenPrompts.add(key);

      selected.push({
        order: selected.length + 1,
        prompt: item.prompt,
        category: item.category,
        difficulty: item.difficulty,
        topic: item.topic,
        expectedKeyPoints: item.expectedKeyPoints,
        suggestedTimeLimitSec: item.suggestedTimeLimitSec,
        aiModel: 'predefined-bank-v1',
      });
    }
    if (selected.length >= safeCount) break;
  }

  return {
    questions: selected,
    aiModel: 'predefined-bank-v1',
  };
};

module.exports = {
  QUESTION_BANK,
  selectPredefinedQuestions,
  findBankQuestionByPrompt,
};
