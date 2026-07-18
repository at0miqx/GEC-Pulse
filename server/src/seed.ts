import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import Post from './models/Post';
import Booking from './models/Booking';
import Wiki from './models/Wiki';

dotenv.config();

const seed = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gec-pulse';
    await mongoose.connect(mongoURI);
    console.log('🔌 Connected to MongoDB for seeding...');

    // Clear all collections
    await User.deleteMany({});
    await Post.deleteMany({});
    await Booking.deleteMany({});
    await Wiki.deleteMany({});
    console.log('🧹 Cleared existing data.');

    // ──────────────────────────────────────────────
    // CREATE 5 DEMO USERS
    // ──────────────────────────────────────────────

    const rahul = await User.create({
      empId: '1234567',
      name: 'Rahul Sharma',
      phase: 'Phase 3 (Stream)',
      stream: 'Full-Stack Java',
      aggregateScore: 63,
      assignmentsCompleted: 10,
      totalAssignments: 15,
      karmaXp: 15,
      isFrontrunner: false,
      avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Rahul',
    });

    const ananya = await User.create({
      empId: '1234568',
      name: 'Ananya Rao',
      phase: 'Phase 3 (Stream)',
      stream: 'Full-Stack Java',
      aggregateScore: 96,
      assignmentsCompleted: 15,
      totalAssignments: 15,
      karmaXp: 250,
      isFrontrunner: true,
      avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Ananya',
    });

    const amit = await User.create({
      empId: '1234569',
      name: 'Amit Patel',
      phase: 'Phase 2 (Generic)',
      stream: 'Core Engineering',
      aggregateScore: 78,
      assignmentsCompleted: 8,
      totalAssignments: 10,
      karmaXp: 90,
      isFrontrunner: false,
      avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Amit',
    });

    const vikram = await User.create({
      empId: '1234570',
      name: 'Vikram Malhotra',
      phase: 'Phase 4 (Capstone)',
      stream: 'Advanced AI & Cloud',
      aggregateScore: 94,
      assignmentsCompleted: 20,
      totalAssignments: 20,
      karmaXp: 410,
      isFrontrunner: true,
      avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Vikram',
    });

    const priya = await User.create({
      empId: '1234571',
      name: 'Priya Nair',
      phase: 'Phase 3 (Stream)',
      stream: 'Quality Engineering',
      aggregateScore: 82,
      assignmentsCompleted: 12,
      totalAssignments: 15,
      karmaXp: 110,
      isFrontrunner: false,
      avatarUrl: 'https://api.dicebear.com/9.x/adventurer/svg?seed=Priya',
    });

    console.log('👥 Created 5 demo users.');

    // ──────────────────────────────────────────────
    // SEED POSTS
    // ──────────────────────────────────────────────

    // Ananya's milestone post
    await Post.create({
      author: ananya._id,
      type: 'milestone',
      text: 'Cleared FA1: 96%! Thanks to the Java Stream mentors for the prep sessions. Feeling pumped for the next sprint! 🚀',
      streamTag: '#java-stream',
      upvotes: 24,
      upvotedBy: [rahul._id, amit._id, vikram._id, priya._id],
      comments: [
        { author: rahul._id, text: 'Incredible score! Can you share your study notes?', createdAt: new Date(Date.now() - 3600000) },
        { author: vikram._id, text: 'Welcome to the Frontrunner club! 🎉', createdAt: new Date(Date.now() - 1800000) },
      ],
    });

    // Amit's Code Red post (required by spec)
    await Post.create({
      author: amit._id,
      type: 'codered',
      text: 'Stuck on Spring Boot Bean Initialization error. "Error creating bean with name \'entityManagerFactory\'". Checked all config files but no luck. Any experts online? #java-stream',
      streamTag: '#java-stream',
      upvotes: 8,
      upvotedBy: [rahul._id, priya._id],
      comments: [
        { author: ananya._id, text: 'Check your application.properties — the datasource URL might be pointing to a wrong port. Had the same issue last week.', createdAt: new Date(Date.now() - 7200000) },
      ],
    });

    // Priya's lifestyle posts (required by spec)
    await Post.create({
      author: priya._id,
      type: 'general',
      text: 'Hot take: Maitri Food Court paneer butter masala vs Oasis Food Court chole bhature — which one wins? Cast your vote below 👇🍛',
      streamTag: '#maitri-vs-oasis',
      upvotes: 42,
      upvotedBy: [rahul._id, ananya._id, amit._id, vikram._id],
      comments: [
        { author: rahul._id, text: 'Maitri paneer all day, no contest!', createdAt: new Date(Date.now() - 5400000) },
        { author: amit._id, text: 'Oasis chole bhature hits different after a 10-hour lab session', createdAt: new Date(Date.now() - 3600000) },
        { author: vikram._id, text: 'Maitri for lunch, Oasis for dinner. This is the way.', createdAt: new Date(Date.now() - 1800000) },
      ],
    });

    await Post.create({
      author: priya._id,
      type: 'general',
      text: '🏠 ECC Housing update: Block C hot water is finally fixed! Also, the new laundry schedule is posted on the notice board near the lobby. Save yourselves a trip.',
      streamTag: '#ecc-housing',
      upvotes: 31,
      upvotedBy: [rahul._id, amit._id, vikram._id],
      comments: [
        { author: rahul._id, text: 'FINALLY. It\'s been 2 weeks!', createdAt: new Date(Date.now() - 7200000) },
        { author: ananya._id, text: 'Thanks for the heads up Priya!', createdAt: new Date(Date.now() - 3600000) },
      ],
    });

    // Vikram's knowledge-sharing post
    await Post.create({
      author: vikram._id,
      type: 'milestone',
      text: '🏆 Just published 3 new Wiki entries on Grading Script Quirks and Common Error patterns. 20/20 assignments cleared — Capstone phase complete! Time to give back to the community.',
      streamTag: '#generic-core',
      upvotes: 56,
      upvotedBy: [rahul._id, ananya._id, amit._id, priya._id],
      comments: [
        { author: amit._id, text: 'Your wiki entries literally saved my FA1 submission. Legend!', createdAt: new Date(Date.now() - 1800000) },
      ],
    });

    // Rahul's general post
    await Post.create({
      author: rahul._id,
      type: 'general',
      text: 'Does anyone have tips for improving aggregate scores? Currently sitting at 63% and the 65% safety line is making me nervous. Any study groups forming?',
      streamTag: '#java-stream',
      upvotes: 5,
      upvotedBy: [priya._id, amit._id],
      comments: [
        { author: ananya._id, text: 'DM me — I run a Java prep group every evening at 7 PM in GEC-2 Lab.', createdAt: new Date(Date.now() - 900000) },
        { author: vikram._id, text: 'Check out my wiki entry on FA1 Blueprint. The scoring formula breakdown will help you prioritize.', createdAt: new Date(Date.now() - 600000) },
      ],
    });

    console.log('📝 Created seed posts (milestones, code reds, lifestyle threads).');

    // ──────────────────────────────────────────────
    // SEED BOOKINGS
    // ──────────────────────────────────────────────

    await Booking.create({
      student: rahul._id,
      mentor: ananya._id,
      timeSlot: '7:30 PM',
      location: 'GEC-2 Food Court',
      status: 'confirmed',
    });

    await Booking.create({
      student: amit._id,
      mentor: vikram._id,
      timeSlot: '6:00 PM',
      location: 'ECC 92 Lounge',
      status: 'completed',
    });

    await Booking.create({
      student: priya._id,
      mentor: ananya._id,
      timeSlot: '9:00 PM',
      location: 'Online MS Teams',
      status: 'completed',
    });

    console.log('📅 Created seed bookings.');

    // ──────────────────────────────────────────────
    // SEED WIKI ARTICLES (Vikram owns multiple)
    // ──────────────────────────────────────────────

    await Wiki.create({
      author: vikram._id,
      title: 'FA1 Scoring Formula Breakdown & Strategy Guide',
      category: 'fa1-blueprint',
      upvotes: 89,
      content: `## Understanding the FA1 Aggregate Calculation

The Foundation Assessment 1 (FA1) aggregate is calculated using a weighted formula across multiple evaluation dimensions. Understanding this formula is critical for strategic preparation.

### The Formula

\`\`\`
Final Aggregate = (MCQ × 0.30) + (Coding Lab × 0.40) + (Viva × 0.15) + (Assignment Avg × 0.15)
\`\`\`

### Weight Distribution Analysis

| Component | Weight | Max Score | Strategy |
|-----------|--------|-----------|----------|
| MCQ Section | 30% | 100 | Focus on conceptual clarity. The GEC question bank recycles patterns from previous batches. |
| Coding Lab | 40% | 100 | This is your make-or-break. Practice the 15 standard patterns from the internal practice portal. |
| Viva Voce | 15% | 100 | Evaluators follow a rubric. Structure your answers: Definition → Example → Edge Case. |
| Assignment Avg | 15% | 100 | Submit all assignments on time. Late submissions cap at 70% regardless of quality. |

### The 65% Safety Line

The mandatory aggregate threshold is 65%. Falling below triggers an automatic extension review. Key insight: even if you score perfectly on MCQ and Viva (100% each), you still need at least 40% on the Coding Lab to clear the safety line.

### Pro Tips from Batch 41 Toppers

1. **Time Management in Coding Lab**: You get 3 hours for 5 problems. Solve the first 3 easy ones in 45 minutes, then focus remaining time on the 2 hard ones.
2. **MCQ Trick**: Eliminate options first. GEC MCQs always have 1 clearly wrong option and 1 partially correct option. The difference between the remaining 2 is usually about edge cases.
3. **Viva Prep**: The evaluator will ask follow-up questions based on YOUR coding lab solutions. Know your own code inside out.`,
    });

    await Wiki.create({
      author: vikram._id,
      title: 'Handling Automated Grading Script Failures in FA1 Environments',
      category: 'grading-script',
      upvotes: 124,
      content: `## The Grading Script Problem

In high-density FA1 (Foundation Assessment) environments, the automated grading script occasionally fails to resolve nested package dependencies. This typically manifests as a \`NullPointerReference\` or \`ClassNotFoundException\` during the post-compile verification phase.

## The Core Issue

The validator expects a rigid hierarchical structure. If the source files are flattened or if a custom build tool (like Gradle 7.x+) is used without the specific GEC-wrapper, the directory mapping breaks.

> **⚠️ ATTENTION:** DO NOT attempt to manually rename the \`.gec_config\` file. This will trigger the anti-tamper protocol and lock the submission for 24 hours.

## Mandatory Directory Structure Fix

To bypass the validation lag, restructure your project as follows before hitting the "Submit" trigger. This ensures the script maps the bytecode to the correct student ID metadata.

\`\`\`
root/
├── .gec_internal/
│   ├── student_meta.json
│   └── build_config.xml
├── src/
│   └── main/
│       └── java/
│           └── com/
│               └── gec/
│                   └── submission/
│                       └── Main.java
├── test/
│   └── GecValidator.java
└── pom.xml (or build.gradle with gec-wrapper plugin)
\`\`\`

## Step-by-Step Fix

1. Ensure your \`pom.xml\` contains the GEC Maven plugin:
\`\`\`xml
<plugin>
  <groupId>com.infosys.gec</groupId>
  <artifactId>gec-validator-plugin</artifactId>
  <version>2.4.1</version>
</plugin>
\`\`\`

2. Run the validation pre-check:
\`\`\`bash
mvn gec:validate -Dstudent.id=YOUR_EMP_ID
\`\`\`

3. If you see \`BUILD SUCCESS\` with the green checkmark, you're safe to submit.

## Common Pitfalls

- **Using IntelliJ's default project structure**: IntelliJ places compiled classes in \`out/\` instead of \`target/\`. The grading script only looks in \`target/classes/\`.
- **Gradle users**: You MUST use the \`gec-wrapper\` plugin. Standard Gradle builds produce a different bytecode layout that the validator rejects.
- **Package naming**: Your main class MUST be in \`com.gec.submission\`. Any other package path returns a silent failure with exit code 0 (misleading!).`,
    });

    await Wiki.create({
      author: vikram._id,
      title: 'Spring Boot Bean Creation Exception — Complete Debugging Guide',
      category: 'common-errors',
      upvotes: 97,
      content: `## The Error

\`\`\`
org.springframework.beans.factory.BeanCreationException: 
Error creating bean with name 'entityManagerFactory' defined in class path resource
\`\`\`

This is the #1 most reported error during Phase 3 Stream evaluations. It's caused by a mismatch between your JPA entity annotations and the database schema the grading environment expects.

## Root Causes (Ranked by Frequency)

### 1. Missing @Entity Annotation (40% of cases)
\`\`\`java
// ❌ WRONG - missing annotation
public class Student {
    private Long id;
    private String name;
}

// ✅ CORRECT
@Entity
@Table(name = "students")
public class Student {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
}
\`\`\`

### 2. application.properties Misconfiguration (35% of cases)
The GEC lab machines use a specific MySQL port (3307, not the default 3306):
\`\`\`properties
# ❌ WRONG
spring.datasource.url=jdbc:mysql://localhost:3306/gec_db

# ✅ CORRECT (GEC Lab Environment)
spring.datasource.url=jdbc:mysql://localhost:3307/gec_db
spring.datasource.username=gec_student
spring.datasource.password=gec_pass_2024
spring.jpa.hibernate.ddl-auto=update
\`\`\`

### 3. Circular Dependency (15% of cases)
If two services inject each other, Spring fails silently in older versions:
\`\`\`java
// Use @Lazy to break the cycle
@Service
public class OrderService {
    @Lazy
    @Autowired
    private PaymentService paymentService;
}
\`\`\`

### 4. Missing Dependency in pom.xml (10% of cases)
\`\`\`xml
<!-- Make sure you have ALL of these -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>mysql</groupId>
    <artifactId>mysql-connector-java</artifactId>
    <scope>runtime</scope>
</dependency>
\`\`\`

## Quick Diagnosis Checklist
1. ✅ All entity classes have @Entity and @Id
2. ✅ application.properties uses port 3307
3. ✅ pom.xml has spring-boot-starter-data-jpa
4. ✅ No circular @Autowired dependencies
5. ✅ Database \`gec_db\` exists on the lab machine`,
    });

    await Wiki.create({
      author: ananya._id,
      title: 'Stream Selection Strategy — Java vs Python vs QE',
      category: 'stream-strategy',
      upvotes: 67,
      content: `## Choosing Your Stream at GEC

After Phase 2 (Generic), you'll be assigned to a specialization stream based on preference + aptitude scores. Here's an honest breakdown from someone who went through it.

## Stream Comparison Matrix

| Factor | Full-Stack Java | Python/AI-ML | Quality Engineering |
|--------|----------------|--------------|-------------------|
| Difficulty | 🔴 High | 🟡 Medium | 🟢 Low-Medium |
| Job Openings | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| FA1 Pass Rate | 68% | 74% | 81% |
| Capstone Complexity | Very High | High | Medium |
| Mentor Availability | High (many Frontrunners) | Medium | Low |

## My Recommendation

**If you scored 80+ in Generic Phase**: Go for Full-Stack Java. The ecosystem (Spring Boot, Microservices, SQL) has the highest demand in Infosys business units. Yes, the FA1 is harder, but the career trajectory is worth it.

**If you scored 65-80 in Generic Phase**: Python/AI-ML is a sweet spot. The learning curve is gentler, and AI/ML projects look fantastic on your internal profile.

**If you scored below 65 in Generic Phase**: Consider Quality Engineering. It's not a "lesser" stream — automated testing with Selenium/Cypress is a genuinely valuable skill. The lower difficulty gives you breathing room to improve your aggregate.

## Hidden Factor: Frontrunner Access

In Java stream, there are 12 active Frontrunners available for booking sessions. Python has 6. QE has only 2. This matters more than you think when you're stuck at 11 PM before a submission deadline.

## Timeline After Selection

- **Week 1-2**: Foundation modules (framework basics)
- **Week 3-4**: Intermediate projects (the grading script evaluations happen here)
- **Week 5-6**: Advanced integration + mini capstone
- **Week 7+**: Final capstone project (if Phase 4 eligible)`,
    });

    await Wiki.create({
      author: vikram._id,
      title: 'NullPointerException in GEC Validator — The Silent Killer',
      category: 'common-errors',
      upvotes: 73,
      content: `## Why Your Submission "Passes" But Scores Zero

The most insidious bug in the GEC grading pipeline: your code compiles, your tests pass locally, the validator shows a green checkmark... but your score comes back as 0.

## The Cause

The GEC validator runs your code in a sandboxed JVM with restricted permissions. If your code tries to:
- Read from System.in (Scanner class)
- Write to files outside /tmp
- Use Thread.sleep() or create new threads
- Access environment variables

...the sandbox silently catches the SecurityException and returns a null result. The grading script interprets null as "no output" = 0 points.

## The Fix

\`\`\`java
// ❌ NEVER do this in GEC submissions
Scanner scanner = new Scanner(System.in);
String input = scanner.nextLine();

// ✅ Use the GEC Input Adapter instead
import com.gec.io.GecInputAdapter;
String input = GecInputAdapter.readLine();
\`\`\`

## How to Test Locally

Add the \`-Dgec.sandbox=true\` flag when running locally to simulate the restricted environment:

\`\`\`bash
java -Dgec.sandbox=true -jar your-submission.jar
\`\`\`

If your code fails with this flag, it WILL fail in the actual grading environment.`,
    });

    console.log('📚 Created seed wiki articles.');

    // ──────────────────────────────────────────────
    console.log('\n✅ Seed completed successfully!');
    console.log(`   👥 Users: ${await User.countDocuments()}`);
    console.log(`   📝 Posts: ${await Post.countDocuments()}`);
    console.log(`   📅 Bookings: ${await Booking.countDocuments()}`);
    console.log(`   📚 Wiki Articles: ${await Wiki.countDocuments()}`);

    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();
