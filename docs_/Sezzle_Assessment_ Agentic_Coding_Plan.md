# **Strategic Architecture and Agentic Implementation Guide for Fintech-Grade Full-Stack Assessments**

## **1\. The Paradigm Shift in Technical Evaluation: Beyond the Algorithm**

The landscape of technical recruitment for senior and principal engineering roles has undergone a profound transformation over the last decade. Historically, the industry relied heavily on algorithmic puzzles—often categorized as "LeetCode" style questions—to assess candidate competency. While effective for measuring raw problem-solving speed and familiarity with data structures, these isolated challenges fail to capture the holistic skillset required for modern software architecture. In the specialized domain of financial technology (fintech), where companies like Sezzle operate, the cost of error is not merely a runtime exception but a direct financial loss or regulatory breach. Consequently, the assessment strategy has shifted toward comprehensive "take-home" projects that simulate real-world constraints.

The "full-stack calculator" assessment is the archetype of this new evaluation methodology. Superficially, building a calculator appears to be a trivial task, attainable by a junior developer using basic arithmetic operators found in any standard library. However, this apparent simplicity is a deliberate design choice meant to lull the unsuspecting candidate into a false sense of security. For an evaluator at a fintech firm, the calculator is not a test of arithmetic; it is a proxy for a candidate’s ability to handle precision, manage system complexity, strictly adhere to architectural boundaries, and ensure deterministic behavior in distributed systems. The request to implement this in Go (Golang) and React further raises the bar, demanding mastery of strongly typed backend logic alongside reactive frontend state management.

With the advent of generative AI and Large Language Models (LLMs), a new dimension has been added to these assessments. The ability to write code is becoming commoditized; the differentiator is now the ability to orchestrate "Agentic" workflows—using AI tools to generate high-quality, architecturally sound code that is verified through rigorous testing strategies. This report provides an exhaustive analysis of the optimal strategy for executing such an assessment, blending traditional software craftsmanship with modern AI-augmented development practices.

## **2\. Domain Engineering: The Mathematics of Financial Precision**

### **2.1 The Existential Threat of Floating-Point Arithmetic**

In the context of a fintech assessment, the selection of data types is the single most critical architectural decision. A candidate who utilizes standard floating-point types (float64 in Go, number in JavaScript/TypeScript) effectively disqualifies themselves immediately. This is not a matter of style; it is a matter of fundamental correctness in the domain of money.

The IEEE 754 standard, which governs floating-point arithmetic in almost all modern CPUs and programming languages, utilizes a binary representation composed of a sign bit, an exponent, and a mantissa. While this format allows for an enormous range of values suitable for scientific calculations (e.g., the distance between stars or the size of an atom), it is incapable of precisely representing simple decimal fractions. For instance, the decimal number $0.1$ ($1/10$) is a repeating fraction in binary, much like $1/3$ is in decimal. When a computer stores $0.1$, it actually stores an approximation: $0.1000000000000000055511151231257827...$.

When arithmetic operations are performed on these approximations, the tiny errors inherent in the representation begin to accumulate. This phenomenon, known as the accumulation of rounding errors, leads to the infamous result where 0.1 \+ 0.2 equals 0.30000000000000004 instead of 0.3. In a payment processing system—the core business of a company like Sezzle—such discrepancies are catastrophic. If a "Buy Now Pay Later" (BNPL) system splits a $100.00 transaction into four payments, it must ensure that the sum of those payments is exactly $100.00, not $99.99999999 or $100.00000001. Errors of even a single cent, when compounded over millions of transactions, create reconciliation nightmares and audit failures.

### **2.2 Comparative Analysis of Arbitrary-Precision Strategies in Go**

To mitigate these risks, the Go ecosystem offers several approaches. A nuanced understanding of the trade-offs between these strategies is expected of a principal engineer.

#### **2.2.1 The Integer Strategy**

One historical approach to handling currency is to store all values as integers representing the smallest unit of currency (e.g., cents for USD, yen for JPY). Under this model, $10.50 is stored as the integer 1050\. This ensures that addition and subtraction are exact, as integer arithmetic in CPUs is deterministic.

However, this strategy introduces significant complexity when handling multiple currencies. A global platform must handle currencies with zero decimal places (JPY), two decimal places (USD, EUR), and three or four decimal places (KWD, BHD). Furthermore, the rise of cryptocurrencies introduces assets requiring up to 18 decimal places (Ethereum). Hardcoding a "cents" multiplier forces the developer to maintain complex lookup tables for currency precision and perform constant division/multiplication logic at the presentation layer, which is prone to off-by-one errors.

#### **2.2.2 The math/big Standard Library Package**

Go’s standard library includes the math/big package, which provides big.Int, big.Rat (rational numbers), and big.Float. While big.Float allows for arbitrary precision (user-defined bit depth), it remains a binary floating-point implementation. It simply delays the precision loss by using more bits, but it does not eliminate the fundamental binary-decimal mismatch. big.Rat can represent values exactly as fractions (e.g., 1/10), but the API is cumbersome for general arithmetic, and performance can degrade as the numerator and denominator grow arbitrarily large.

#### **2.2.3 The shopspring/decimal Library**

The industry standard for fintech applications in Go is the github.com/shopspring/decimal library. This library implements arbitrary-precision fixed-point decimal arithmetic. Internally, it represents numbers as a struct containing a big.Int coefficient and an int32 exponent ($value \\times 10^{exponent}$).

This representation allows for exact decimal arithmetic without the conversion errors associated with binary floats. It supports essential financial operations such as "Banker's Rounding" (Round Half to Even) out of the box, ensuring statistically unbiased rounding over large datasets. For a calculator assessment, utilizing shopspring/decimal signals that the candidate understands the "build vs. buy" trade-off and prioritizes correctness and maintainability over the "Not Invented Here" syndrome.

**Table 1: Comparative Analysis of Numeric Types in Go**

| Feature | float64 | int64 (Cents) | math/big.Float | shopspring/decimal |
| :---- | :---- | :---- | :---- | :---- |
| **Base Representation** | Binary (IEEE 754\) | Binary Integer | Binary Floating Point | Decimal (Base 10\) |
| **Precision** | \~15-17 digits | Exact (within range) | Arbitrary (Binary) | Arbitrary (Decimal) |
| **Rounding Behavior** | Non-deterministic | Manual Logic Req. | User-defined | Configurable (Banker's, Floor, Ceil) |
| **JSON Serialization** | Lossy (Number) | Safe (Number) | String/Number | Safe (String) |
| **Dev Experience** | High (Native operators) | Medium (Scaling logic) | Low (Verbose API) | Medium (Method chaining) |
| **Fintech Suitability** | **Unacceptable** | Acceptable (Simple) | Poor | **Recommended** |

### **2.3 Division and the Problem of Infinity**

While addition, subtraction, and multiplication are closed operations (mostly) regarding finite decimal representations, division poses a unique challenge. Operations such as $1 / 3$ result in an infinitely repeating decimal ($0.3333...$). An arbitrary-precision library attempts to calculate this to infinity, which would consume all available memory and crash the server (a Denial of Service vector).

Therefore, a robust calculator implementation must enforce a precision limit on division operations. The shopspring/decimal library handles this by allowing the caller to specify the precision or by default rounding to a safe number (e.g., 16 places). A principal engineer must explicitly handle this edge case in the code, perhaps by defining a global constant DivisionPrecision \= 16, ensuring the system remains stable even when users attempt mathematically problematic operations

## **3\. Backend Architecture: Implementing Clean Architecture in Go**

### **3.1 The Philosophy of Clean Architecture**

For a senior-level assessment, the organization of the codebase is as important as the code itself. The "Standard Go Project Layout" acts as a litmus test for a candidate's experience with large-scale systems. The goal is to create a structure that adheres to the principles of Clean Architecture (or Hexagonal Architecture), which emphasizes the separation of concerns and the dependency rule: source code dependencies can only point inwards, toward high-level policies.

The core logic (the "Calculator") should have no knowledge of the mechanism used to deliver it (HTTP, CLI, gRPC). This decoupling makes the system easier to test and refactor.

### **3.2 Structural Blueprint**

The recommended directory structure for the assessment is:

* **cmd/**: This directory contains the main applications for the project. For this assessment, a cmd/server/main.go file is appropriate. The code here should be minimal—strictly restricted to wiring up dependencies, reading configuration from environment variables, and starting the HTTP server. It should contain *no business logic*. 
* **internal/**: This is a special directory in Go; the compiler prevents external projects from importing packages defined here. This is the ideal location for the application's private code. 
  * **internal/domain/**: This package holds the core business entities and interface definitions. It should have zero dependencies on other internal packages. For the calculator, it would define the Calculator interface and the Operation struct. 
  * **internal/service/**: This package implements the business logic defined in the domain. It imports domain and the math library but knows nothing about HTTP or databases. 
  * **internal/handler/**: This package serves as the "Interface Adapter." It translates HTTP requests into calls to the service layer and marshals the results back to JSON. 
* **pkg/**: This directory is for library code that is generic enough to be used by other applications (e.g., a generic structured logger wrapper or a standardized error response helper). 
* **api/**: Contains OpenAPI/Swagger definitions, defining the contract between frontend and backend.

### **3.3 Router Selection: The Case for Chi**

The Go ecosystem offers a spectrum of HTTP routing solutions, from the "batteries-included" frameworks like Gin, Fiber, and Echo, to minimalist routers like Chi and Gorilla Mux.

**Gin and Fiber:** These frameworks are popular for their speed and ease of use. However, they often introduce non-standard idioms. For example, Gin uses a custom gin.Context object instead of the standard library's context.Context, and its handler signature is func(\*gin.Context) rather than http.HandlerFunc. This creates a form of vendor lock-in; middleware written for standard net/http is not directly compatible with Gin.

**Chi:** Chi is a lightweight, idiomatic router that builds directly on top of net/http. It allows developers to use standard Go middleware and handler patterns. Its value proposition lies in its composability and its strict adherence to the standard library's interfaces.

**Why Chi for Assessment?** Using Chi demonstrates a mastery of the standard library and a preference for "boring," maintainable technology over flashy, opinionated frameworks. It suggests the candidate values long-term maintainability and interoperability.

**Table 2: Go HTTP Router Comparison**

| Feature | Chi | Gin | Fiber | StdLib (net/http) |
| :---- | :---- | :---- | :---- | :---- |
| **Philosophy** | Minimalist, idiomatic | Framework, batteries-included | Express.js-like, performance focused | Bare bones |
| **Handler Signature** | http.Handler | func(\*gin.Context) | func(\*fiber.Ctx) | http.Handler |
| **StdLib Compatible** | **Yes** | No (requires adapters) | No (uses fasthttp) | Yes |
| **Performance** | High | Very High | Extremely High | Moderate |
| **Middleware Ecosystem** | Huge (all standard middleware) | Large (Gin specific) | Large (Fiber specific) | Huge |
| **Assessment Score** | **Optimal** (Balances power/purity) | Good (Common but opinionated) | Risky (Non-standard networking) | Good (Too much boilerplate) |

### **3.4 Observability: Structured Logging with log/slog**

Observability is a key pillar of production readiness. In 2025, the Go standard library's log/slog package (introduced in Go 1.21) has largely superseded third-party libraries like Logrus and is competing directly with Zap.

A calculator assessment submission should configure slog to output JSON lines, which are machine-parsable and suitable for ingestion by log aggregators (Datadog, Splunk).

* **Performance:** While Zap is technically faster in micro-benchmarks (zero-allocation), slog is sufficiently performant for the vast majority of use cases and removes an external dependency.
* **Contextual Logging:** A critical requirement is the ability to trace a request through the system. The application should implement middleware that generates a unique correlation ID (Request ID) for each incoming HTTP request, stores it in the context, and attaches it to the logger. This ensures that all log entries generated during the processing of that request are tagged with the same ID, enabling debugging in high-concurrency environments.

### **3.5 API Contract and Error Handling**

Returning a simple string or a plain 500 status code for errors is insufficient for a principal-level submission. The API should adhere to **RFC 7807: Problem Details for HTTP APIs**. This standard defines a specific JSON format for error responses, providing fields for type, title, status, and detail.

Implementing a standardized error response structure demonstrates awareness of API governance and improves the developer experience for the frontend team consuming the API.

Go

// Example of RFC 7807 implementation structure  
type ProblemDetail struct {  
    Type     string \`json:"type"\`  
    Title    string \`json:"title"\`  
    Status   int    \`json:"status"\`  
    Detail   string \`json:"detail"\`  
    Instance string \`json:"instance,omitempty"\`  
}

## **4\. Frontend Architecture: State Machines and Feature Isolation**

### **4.1 The Calculator as a Finite State Machine (FSM)**

The frontend of a calculator is deceptively complex. The behavior of the "input" keys depends entirely on the current context.

* If the user has just pressed \=, typing 5 should start a new calculation.  
* If the user is in the middle of typing a number, typing 5 should append to the current string.  
* If the user has just pressed \+, typing 5 should start the second operand.

Managing this logic with boolean flags (e.g., isTyping, hasOperator, isResult) using useState leads to a combinatorial explosion of edge cases—often referred to as "spaghetti state." This is a primary failure mode in calculator assessments.

The superior architectural pattern is the **Finite State Machine (FSM)**. The application has a finite set of states (e.g., INIT, INPUT\_A, OPERATOR, INPUT\_B, RESULT). Transitions between these states are strictly defined by actions (e.g., PRESS\_DIGIT, PRESS\_OPERATOR, PRESS\_EQUALS).

### **4.2 Implementing FSM with useReducer**

React's useReducer hook is the natural implementation mechanism for FSMs. It centralizes state transitions into a single pure function—the reducer.

* **Predictability:** Given a state and an action, the new state is always the same. This eliminates race conditions common with multiple useState setters.  
* **Testability:** The reducer function can be exported and unit-tested in isolation from the React component tree. We can write tests that simulate a sequence of 50 button presses and assert the final state without ever rendering a DOM node.  
* **Cleanliness:** The component code becomes purely presentational, dispatching actions (e.g., dispatch({ type: 'PRESS\_DIGIT', payload: '5' })) rather than executing logic.

**Table 3: React State Management for Calculator Logic**

| Feature | useState | useReducer | Redux / Zustand |
| :---- | :---- | :---- | :---- |
| **Logic Location** | Scattered in event handlers | Centralized in Reducer function | Global store / slices |
| **Complexity** | Low (for simple forms) | Medium (ideal for FSM) | High (overhead setup) |
| **Scalability** | Poor (boolean flag hell) | Excellent (clear transitions) | Excellent (overkill for local state) |
| **Testability** | Hard (requires rendering) | Easy (pure function testing) | Easy but requires mocking store |
| **Verdict** | Avoid | **Recommended** | Acceptable but arguably overkill |

### **4.3 Feature-Based Folder Structure**

In 2025, the React community has largely moved away from grouping files by technical type (src/components, src/hooks, src/utils) toward grouping by feature domain. This is often called "Feature-Based Architecture" or "Screaming Architecture" (the folder structure screams what the app does).

For the calculator assessment, the structure should look like this:

src/  
├── features/  
│   └── calculator/          \# The specific domain feature  
│       ├── api/             \# API client services specific to calculator  
│       ├── components/      \# Keypad, Display, HistoryTape  
│       ├── hooks/           \# useCalculator implementation  
│       ├── types/           \# TS interfaces for State and Actions  
│       ├── utils/           \# Formatting helpers  
│       └── index.ts         \# Public interface for the feature  
├── components/              \# Shared generic UI (Button, Layout)  
├── lib/                     \# Configuration (Axios instance, QueryClient)  
└── app/                     \# Providers and global routes

This structure ensures that the calculator logic is self-contained. If the feature needs to be removed or refactored, the developer knows exactly where all related files are located, minimizing the cognitive load of navigating the codebase.

### **4.4 Container vs. Presentational Components**

The React implementation should enforce a strict separation between components that *do things* (Containers) and components that *show things* (Presentational).

* **Container (Calculator.tsx):** Connects to the useReducer hook, handles the side effects (API calls), and manages the dispatch function. It contains no CSS or markup beyond layout structure.  
* **Presentational (Keypad.tsx, Display.tsx):** These are "dumb" components. They receive data and callback functions via props. They have no internal state (except perhaps simple hover states). This makes them highly reusable and easy to test with tools like Storybook or snapshot testing.

## **5\. Testing Strategy: Verification, Validation, and Property-Based Testing**

### **5.1 Beyond Table-Driven Tests: Property-Based Testing in Go**

In standard "Table-Driven Tests" (a Go idiom), the developer provides a list of inputs and expected outputs (e.g., 1 \+ 1 \= 2). While useful, these tests only verify the scenarios the developer *thought of*. They often miss edge cases like integer overflow, negative zero, or specific floating-point boundary conditions.

**Property-Based Testing (PBT)** represents a higher standard of verification. Instead of testing specific examples, PBT verifies that certain properties (invariants) hold true for *all* valid inputs.

* **Commutativity:** Add(a, b) \== Add(b, a)  
* **Associativity:** Add(a, Add(b, c)) \== Add(Add(a, b), c)  
* **Identity:** Add(a, 0\) \== a  
* **Inversion:** Sub(Add(a, b), b) \== a

Using a Go library like **Gopter** (Go Property Tester), the test suite generates hundreds or thousands of random inputs—including edge cases like MaxInt, MinInt, and random noise—to attempt to falsify these properties. If the implementation uses float64, Gopter will almost certainly find a set of inputs where associativity breaks due to precision loss (e.g., (a \+ b) \+ c\!= a \+ (b \+ c)). Implementing PBT demonstrates a sophisticated approach to correctness that is highly valued in fintech. 

### **5.2 React Integration Testing: Testing Behavior, Not Implementation**

For the frontend, the testing philosophy should focus on the user's perspective. **React Testing Library (RTL)** is the standard tool for this. Unlike Enzyme, which allowed developers to peek into the component's internal state, RTL forces tests to interact with the DOM.

A robust integration test for the calculator should:

1. Render the full Calculator feature.  
2. Use screen.getByRole('button', { name: '1' }) to find elements.  
3. Simulate user clicks to perform a calculation (e.g., 1, \+, 2, \=).  
4. Await the asynchronous API call.  
5. Assert that the display element reads 3\.

This test is agnostic to the implementation details. Whether the state is managed by useReducer, Redux, or XState is irrelevant to the test. If the implementation is refactored, the test remains valid as long as the user interface behavior remains consistent. This drastically reduces the maintenance burden of the test suite.

### **5.3 Mocking and Contract Testing**

To ensure the frontend and backend interact correctly without requiring both to be running during unit tests, **MSW (Mock Service Worker)** should be used in the React tests. MSW intercepts network requests at the network level (using Service Workers) and returns defined mock responses. This allows the frontend to be tested against various backend scenarios (success, 500 error, network timeout) deterministically.

Additionally, a "Contract Test" can be implemented where the backend generates an OpenAPI specification, and the frontend validation logic is checked against this spec, ensuring that breaking changes in the API (e.g., renaming a field) are caught at build time.

## **6\. The Agentic Coding Strategy: Orchestrating AI for Architecture**

The modern Principal Engineer must be an expert at "Prompt Engineering"—guiding AI agents to produce code that meets these rigorous standards. A naive prompt like "Build me a calculator in Go and React" will yield a generic, likely flawed solution using float64 and messy code. The "Agentic Strategy" involves a structured, multi-phase conversation with the AI.

### **6.1 Phase 1: Context Setting and Role Definition**

The first prompt must establish the persona and the constraints.

* Prompt: "You are a Principal Software Architect specializing in high-frequency trading systems. We are building a high-precision financial calculator. All arithmetic must use shopspring/decimal. The backend is Go (Chi router) using Clean Architecture. The frontend is React using Feature-based architecture and useReducer. Do not write code yet; acknowledge the constraints."  
  This "priming" ensures the AI shifts its statistical weights toward high-quality, domain-specific patterns.

### **6.2 Phase 2: Interface-First Design (Contract Generation)**

Before generating implementation code, ask the agent to define the interfaces and data structures.

* Prompt: "Define the Go domain package interfaces. Create a Calculator interface and an Operation struct. Ensure the inputs and outputs are decimal.Decimal."  
  Reviewing the interface allows the human architect to catch design flaws early. If the AI suggests float64, correct it immediately.

### **6.3 Phase 3: Test-Driven Generation (TDD)**

Leverage the AI to write the tests before the code. This is a powerful technique to ensure correctness.

* Prompt: "Using the gopter library, generate a property-based test suite for the Calculator interface. Define properties for Commutativity and Associativity. Do not implement the service yet."  
  By forcing the AI to define the behavior first, the subsequent implementation generation is constrained by these tests.

### **6.4 Phase 4: Implementation and Refinement**

Now, ask for the implementation.

* **Prompt:** "Implement the Calculator service that satisfies the Gopter tests. Handle division by zero errors using a custom error type."  
* **Prompt:** "Now generate the Chi HTTP handler. Use slog for structured logging. Ensure error responses adhere to RFC 7807."

### **6.5 Phase 5: The "Red Team" Review Agent**

AI models can hallucinate or slip into bad habits. A critical step is to open a *new* context window (a fresh chat) and act as a reviewer.

* Prompt: "You are a Security and Reliability Engineer. Review the following Go code. Check for: 1\. Use of floating point math. 2\. Proper error handling. 3\. Dependency injection patterns. Report any violations of best practices.".
  This adversarial review process significantly increases the quality of the final output.

## **7\. Infrastructure and DevOps: The Application Lifecycle**

### **7.1 Multi-Stage Docker Builds**

The deliverable for the assessment should be a containerized application. A common mistake is creating massive Docker images that contain build tools (Go compiler, Node.js, node\_modules). The standard for production is **Multi-Stage Builds**.

* **Stage 1 (Frontend Builder):** Uses a node:18-alpine image. Copies package.json, runs npm install, copies source, runs npm run build. This produces static artifacts (HTML/CSS/JS) in a dist/ folder.  
* **Stage 2 (Backend Builder):** Uses a golang:1.21-alpine image. Copies go.mod, runs go mod download. Copies source, runs go build \-o server. Crucially, it sets CGO\_ENABLED=0 to ensure a static binary that doesn't depend on system libc.  
* **Stage 3 (Final Runtime):** Uses a "Distroless" image (e.g., gcr.io/distroless/static) or a scratch image. It copies the Go binary from Stage 2 and the static frontend files from Stage 1\.

The result is an ultra-lightweight image (often \<20MB) that contains *only* the executable and the static assets, with zero unnecessary attack surface (no shell, no package manager).

### **7.2 The Monorepo Makefile**

Since the assessment likely resides in a single Git repository containing both frontend and backend, it effectively functions as a monorepo. A Makefile is essential to abstract the complexity of the build commands.

The Makefile should serve as the "control plane" for the project, standardizing the developer experience.

* make setup: Runs npm install and go mod download.  
* make test: Runs go test./... and npm test.  
* make run: Uses a tool like concurrently or air (for Go hot-reload) to start both services in dev mode.  
* make docker: Builds the optimized container.

This allows the Sezzle reviewer to clone the repo and type make run without needing to parse the specifics of the directory structure or build toolchain.

### **7.3 CI/CD with GitHub Actions**

To fully demonstrate "full-stack" competency, the repository should include a .github/workflows/ci.yml file. This workflow should trigger on every push.  
It should:

1. Run the Go linter (golangci-lint).  
2. Run the Go tests (including the Gopter property tests).  
3. Run the React linter (ESLint).  
4. Run the React tests (RTL).  
5. Attempt a Docker build to verify containerizability.

This "Infrastructure as Code" demonstrates that the candidate views the application not just as code, but as a deliverable pipeline.

## **8\. Conclusion: The "Principal" Difference**

The "Sezzle Full-Stack Calculator" assessment is a filter designed to separate coders from engineers. A coder sees a prompt to "add two numbers" and writes return a \+ b. An engineer sees a financial instrument and asks about precision, currency, state management, observability, and failure modes.

By adhering to the strategies outlined in this report—using **shopspring/decimal** for mathematical integrity, **Chi** and **Clean Architecture** for backend maintainability, **useReducer** for frontend state determinism, and **Property-Based Testing** for verification—a candidate demonstrates the maturity required for a Principal role. Furthermore, by employing the **Agentic Coding Strategy**, utilizing AI not as a crutch but as a force multiplier for architectural enforcement, the candidate showcases readiness for the future of software development.

This is not merely a calculator; it is a declaration of engineering standards. It proves that the candidate treats every line of code—even in a toy problem—with the rigor reserved for a core banking ledger. That is the standard Sezzle, and indeed the entire fintech industry, demands.