import XCTest
@testable import KanjiJourney
import SharedCore

/// Unit tests for RecognitionViewModel and the shared-core game types it shows.
/// The view model is driven through its real API: `start(container:)`, `submitAnswer(_:)`, `next()`, `reset()`.
/// Kotlin default arguments do not reach Swift, so every shared-core constructor below passes all of its fields.
@MainActor
final class RecognitionViewModelTests: XCTestCase {

    var viewModel: RecognitionViewModel!

    override func setUp() async throws {
        try await super.setUp()
        viewModel = RecognitionViewModel()
    }

    override func tearDown() async throws {
        viewModel = nil
        try await super.tearDown()
    }

    /// Waits on the main actor until `condition` holds or `timeout` seconds pass.
    private func waitUntil(_ timeout: TimeInterval = 10, _ condition: () -> Bool) async -> Bool {
        let deadline = Date().addingTimeInterval(timeout)
        while Date() < deadline {
            if condition() { return true }
            try? await Task.sleep(nanoseconds: 50_000_000)
        }
        return condition()
    }

    // MARK: - Initial state

    func testInitialState() {
        XCTAssertNil(viewModel.currentQuestion)
        XCTAssertNil(viewModel.selectedAnswer)
        XCTAssertNil(viewModel.isCorrect)
        XCTAssertNil(viewModel.errorMessage)
        XCTAssertNil(viewModel.sessionResult)
        XCTAssertFalse(viewModel.showResult)
        XCTAssertFalse(viewModel.sessionComplete)
        XCTAssertFalse(viewModel.showDiscovery)
        XCTAssertEqual(viewModel.questionNumber, 0)
        XCTAssertEqual(viewModel.totalQuestions, 10)
        XCTAssertEqual(viewModel.correctCount, 0)
        XCTAssertEqual(viewModel.sessionXp, 0)
        XCTAssertTrue(viewModel.newDiscoveries.isEmpty)
    }

    // MARK: - Reset

    func testResetClearsProgress() {
        viewModel.questionNumber = 3
        viewModel.correctCount = 2
        viewModel.currentCombo = 2
        viewModel.comboMax = 2
        viewModel.sessionXp = 24
        viewModel.xpGained = 12
        viewModel.selectedAnswer = "にち"
        viewModel.isCorrect = true
        viewModel.showResult = true
        viewModel.sessionComplete = true
        viewModel.errorMessage = "Failed to start session"
        viewModel.showDiscovery = true

        viewModel.reset()

        XCTAssertNil(viewModel.currentQuestion)
        XCTAssertNil(viewModel.selectedAnswer)
        XCTAssertNil(viewModel.isCorrect)
        XCTAssertNil(viewModel.errorMessage)
        XCTAssertFalse(viewModel.showResult)
        XCTAssertFalse(viewModel.sessionComplete)
        XCTAssertFalse(viewModel.showDiscovery)
        XCTAssertEqual(viewModel.questionNumber, 0)
        XCTAssertEqual(viewModel.correctCount, 0)
        XCTAssertEqual(viewModel.currentCombo, 0)
        XCTAssertEqual(viewModel.comboMax, 0)
        XCTAssertEqual(viewModel.sessionXp, 0)
        XCTAssertEqual(viewModel.xpGained, 0)
    }

    // MARK: - Before a session starts

    func testSubmitAnswerBeforeStartIsIgnored() {
        viewModel.submitAnswer("にち")

        XCTAssertNil(viewModel.selectedAnswer)
        XCTAssertNil(viewModel.isCorrect)
        XCTAssertFalse(viewModel.showResult)
    }

    func testNextBeforeStartIsIgnored() async {
        viewModel.next()
        try? await Task.sleep(nanoseconds: 200_000_000)

        XCTAssertEqual(viewModel.questionNumber, 0)
        XCTAssertNil(viewModel.currentQuestion)
        XCTAssertFalse(viewModel.sessionComplete)
    }

    // MARK: - Shared-core game types

    private func sampleQuestion() -> Question {
        Question(
            kanjiId: 1,
            kanjiLiteral: "日",
            correctAnswer: "にち",
            choices: ["にち", "ひ", "か", "げつ"],
            questionText: "What is the reading?",
            isNewCard: true,
            strokePaths: [],
            srsState: "new",
            vocabId: nil,
            vocabReading: nil,
            vocabQuestionType: nil,
            exampleSentenceJa: nil,
            exampleSentenceEn: nil,
            kanjiBreakdown: [],
            vocabKanjiIds: [],
            radicalNameJp: nil,
            kanjiGrade: KotlinInt(int: 1),
            kanjiFrequency: nil,
            kanjiStrokeCount: 4,
            kunReadings: ["ひ", "か"],
            onReadings: ["ニチ", "ジツ"],
            exampleWords: [],
            kanjiMeaning: "sun, day"
        )
    }

    func testQuestionProperties() {
        let question = sampleQuestion()

        XCTAssertEqual(question.kanjiLiteral, "日")
        XCTAssertEqual(question.choices.count, 4)
        XCTAssertTrue(question.choices.contains(question.correctAnswer))
        XCTAssertEqual(question.kanjiStrokeCount, 4)
        XCTAssertEqual(question.kanjiGrade?.intValue, 1)
        XCTAssertEqual(question.onReadings, ["ニチ", "ジツ"])
        XCTAssertEqual(question.kanjiMeaning, "sun, day")
    }

    func testGameStateAwaitingAnswerProperties() {
        let state = GameState.AwaitingAnswer(
            question: sampleQuestion(),
            questionNumber: 1,
            totalQuestions: 10,
            currentCombo: 0,
            sessionXp: 0
        )

        XCTAssertEqual(state.questionNumber, 1)
        XCTAssertEqual(state.totalQuestions, 10)
        XCTAssertEqual(state.currentCombo, 0)
        XCTAssertEqual(state.sessionXp, 0)
        XCTAssertEqual(state.question.kanjiLiteral, "日")
    }

    func testGameStateShowingResultProperties() {
        let state = GameState.ShowingResult(
            question: sampleQuestion(),
            selectedAnswer: "にち",
            isCorrect: true,
            quality: 5,
            xpGained: 10,
            currentCombo: 1,
            questionNumber: 1,
            totalQuestions: 10,
            sessionXp: 10,
            discoveredItems: [],
            itemLevelUp: false
        )

        XCTAssertTrue(state.isCorrect)
        XCTAssertEqual(state.xpGained, 10)
        XCTAssertEqual(state.selectedAnswer, "にち")
        XCTAssertEqual(state.quality, 5)
        XCTAssertTrue(state.discoveredItems.isEmpty)
        XCTAssertFalse(state.itemLevelUp)
    }

    func testGameStateSessionCompleteProperties() {
        let stats = SessionStats(
            gameMode: .recognition,
            cardsStudied: 10,
            correctCount: 8,
            comboMax: 5,
            xpEarned: 100,
            durationSec: 120,
            touchedKanjiIds: (1...10).map { KotlinInt(int: Int32($0)) },
            touchedVocabIds: [],
            newlyCollectedKanji: [DiscoveredKanjiInfo(kanjiId: 1, literal: "日", meaning: "sun, day")]
        )

        let state = GameState.SessionComplete(stats: stats)

        XCTAssertEqual(state.stats.cardsStudied, 10)
        XCTAssertEqual(state.stats.correctCount, 8)
        XCTAssertEqual(state.stats.comboMax, 5)
        XCTAssertEqual(state.stats.xpEarned, 100)
        XCTAssertEqual(state.stats.durationSec, 120)
        XCTAssertEqual(state.stats.touchedKanjiIds.count, 10)
        XCTAssertEqual(state.stats.newlyCollectedKanji.first?.literal, "日")
    }

    func testGameStateErrorProperties() {
        let state = GameState.Error(message: "No kanji available")

        XCTAssertEqual(state.message, "No kanji available")
    }
}

// MARK: - Integration (uses the app's bundled kanji database)

extension RecognitionViewModelTests {

    /// One question from start to the end of the session, through the real game engine.
    func testOneQuestionSessionFromStartToComplete() async throws {
        let container = AppContainer()
        if let initError = container.initError {
            XCTFail("App container did not start: \(initError)")
            return
        }

        viewModel.start(container: container, questionCount: 1)
        XCTAssertEqual(viewModel.totalQuestions, 1)

        let ready = await waitUntil { viewModel.currentQuestion != nil || viewModel.errorMessage != nil || viewModel.sessionComplete }
        XCTAssertTrue(ready, "No question, error or session end within 10 s")
        XCTAssertNil(viewModel.errorMessage)

        let question = try XCTUnwrap(viewModel.currentQuestion, "The session ended before a first question")
        XCTAssertEqual(viewModel.questionNumber, 1)
        XCTAssertTrue(question.choices.contains(question.correctAnswer))

        viewModel.submitAnswer(question.correctAnswer)
        XCTAssertEqual(viewModel.selectedAnswer, question.correctAnswer)

        let answered = await waitUntil { viewModel.showResult }
        XCTAssertTrue(answered, "No result within 10 s")
        XCTAssertEqual(viewModel.isCorrect, true)
        XCTAssertEqual(viewModel.correctCount, 1)
        XCTAssertEqual(viewModel.xpGained, 10)

        viewModel.next()
        let finished = await waitUntil { viewModel.sessionComplete }
        XCTAssertTrue(finished, "The one-question session did not end within 10 s")
    }
}
