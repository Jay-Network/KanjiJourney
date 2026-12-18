import SwiftUI
import SharedCore

private let radicalColor = Color(hex: 0x795548)

/// Radical recognition game screen. Mirrors Android's RadicalRecognitionScreen.kt.
/// Shows radical images and 4 answer choices.
struct RadicalRecognitionView: View {
    @EnvironmentObject var container: AppContainer
    @StateObject private var viewModel = RadicalRecognitionViewModel()
    var onBack: () -> Void = {}

    var body: some View {
        ZStack {
            KanjiJourneyTheme.background.ignoresSafeArea()

            if let error = viewModel.errorMessage {
                errorContent(error)
            } else if viewModel.sessionComplete {
                sessionCompleteView
            } else if let question = viewModel.currentQuestion {
                questionView(question)
            } else {
                loadingContent
            }
        }
        .navigationBarBackButtonHidden(true)
        .toolbar {
            ToolbarItem(placement: .navigationBarLeading) {
                Button(action: onBack) {
                    Image(systemName: "chevron.left").accessibilityHidden(true); Text("Back")
                }.foregroundColor(GlassBrand.current)
            }
            ToolbarItem(placement: .principal) {
                Text("Radical Recognition").font(.headline).foregroundColor(GlassColors.textPrimary)
            }
        }
        .toolbarBackground(GlassColors.surfaceLight, for: .navigationBar)
        .toolbarBackground(.visible, for: .navigationBar)
        .task {
            if viewModel.currentQuestion == nil && !viewModel.sessionComplete {
                viewModel.start(container: container)
            }
        }
    }

    // MARK: - Loading

    private var loadingContent: some View {
        VStack(spacing: KanjiJourneyTheme.spacingM) {
            Text("Preparing questions...").font(KanjiJourneyTheme.titleMedium)
            ProgressView().tint(radicalColor)
        }
    }

    // MARK: - Question

    private func questionView(_ question: Question) -> some View {
        ScrollView {
            VStack(spacing: 0) {
                progressRow
                    .padding(.horizontal, KanjiJourneyTheme.spacingM)
                    .padding(.top, KanjiJourneyTheme.spacingS)

                ProgressView(value: Float(viewModel.questionNumber), total: Float(viewModel.totalQuestions))
                    .tint(radicalColor)
                    .padding(.horizontal, KanjiJourneyTheme.spacingM)
                    .padding(.vertical, 8)

                Spacer().frame(height: KanjiJourneyTheme.spacingL)

                Text(question.questionText)
                    .font(KanjiJourneyTheme.titleMedium)
                    .foregroundColor(KanjiJourneyTheme.onSurfaceVariant)

                Spacer().frame(height: KanjiJourneyTheme.spacingM)

                // Radical image card
                RoundedRectangle(cornerRadius: KanjiJourneyTheme.radiusM)
                    .fill(KanjiJourneyTheme.surface)
                    .shadow(color: .black.opacity(0.1), radius: 4, y: 2)
                    .frame(width: 200, height: 200)
                    .overlay(
                        RadicalImage(
                            radicalId: question.kanjiId,
                            contentDescription: question.kanjiLiteral
                        )
                        .frame(width: 160, height: 160)
                    )

                Spacer().frame(height: 32)

                // Result feedback
                if let correct = viewModel.isCorrect {
                    VStack(spacing: 4) {
                        Text(correct ? "+\(viewModel.xpGained) XP" : "Incorrect")
                            .font(KanjiJourneyTheme.titleLarge).fontWeight(.bold)
                            .foregroundColor(correct ? radicalColor : KanjiJourneyTheme.error)
                            .transition(.scale.combined(with: .opacity))

                        if let nameJp = question.radicalNameJp, !nameJp.isEmpty {
                            Text("\(question.kanjiLiteral)  \(nameJp)")
                                .font(KanjiJourneyTheme.bodyLarge)
                                .foregroundColor(KanjiJourneyTheme.onSurfaceVariant)
                        }

                        if !(correct) {
                            Text("Answer: \(question.correctAnswer)")
                                .font(KanjiJourneyTheme.bodyMedium)
                                .foregroundColor(KanjiJourneyTheme.onSurfaceVariant)
                        }
                    }
                    Spacer().frame(height: KanjiJourneyTheme.spacingM)
                }

                // 2x2 answer grid
                answerGrid(question)
                    .padding(.horizontal, KanjiJourneyTheme.spacingM)

                if viewModel.showResult {
                    Spacer().frame(height: KanjiJourneyTheme.spacingL)
                    Button(action: viewModel.next) {
                        Text("Next").font(KanjiJourneyTheme.labelLarge).fontWeight(.bold)
                            .foregroundColor(.white)
                            .frame(maxWidth: .infinity).frame(height: 48)
                            .background(radicalColor)
                            .cornerRadius(KanjiJourneyTheme.radiusM)
                    }
                    .padding(.horizontal, KanjiJourneyTheme.spacingM)
                }

                Spacer().frame(height: KanjiJourneyTheme.spacingL)
            }
        }
    }

    private var progressRow: some View {
        HStack {
            Text("\(viewModel.questionNumber) / \(viewModel.totalQuestions)")
                .accessibilityLabel("Question \(viewModel.questionNumber) of \(viewModel.totalQuestions)")
                .font(KanjiJourneyTheme.bodyMedium)
            Spacer()
            if viewModel.currentCombo > 1 {
                Text("\(viewModel.currentCombo)x combo")
                    .font(KanjiJourneyTheme.bodyMedium).fontWeight(.bold)
                    .foregroundColor(radicalColor)
            }
            Spacer()
            Text("\(viewModel.sessionXp) XP")
                .font(KanjiJourneyTheme.bodyMedium).foregroundColor(radicalColor)
        }
        .accessibilityElement(children: .combine)
    }

    private func answerGrid(_ question: Question) -> some View {
        let choices = question.choices
        return VStack(spacing: 12) {
            ForEach(0..<(choices.count + 1) / 2, id: \.self) { rowIndex in
                HStack(spacing: 12) {
                    ForEach(0..<2, id: \.self) { colIndex in
                        let index = rowIndex * 2 + colIndex
                        if index < choices.count {
                            answerButton(choices[index], question: question)
                        }
                    }
                }
            }
        }
    }

    private func answerButton(_ choice: String, question: Question) -> some View {
        let isSelected = viewModel.selectedAnswer == choice
        let isAnswer = choice == question.correctAnswer
        let showing = viewModel.showResult

        let bgColor: Color = {
            if !showing { return radicalColor }
            if isAnswer { return Color(hex: 0x4CAF50) }
            if isSelected { return KanjiJourneyTheme.error }
            return KanjiJourneyTheme.surfaceVariant
        }()

        return Button {
            if !viewModel.showResult { viewModel.submitAnswer(choice) }
        } label: {
            Text(choice).font(.system(size: 16)).foregroundColor(showing && !isAnswer && !isSelected ? GlassColors.textPrimary : Color.white)
                .multilineTextAlignment(.center).lineLimit(2)
                .frame(maxWidth: .infinity).frame(height: 56)
                .background(bgColor.opacity(showing && !isAnswer && !isSelected ? 0.6 : 1.0))
                .cornerRadius(KanjiJourneyTheme.radiusM)
        }
        .disabled(viewModel.showResult)
        .accessibilityLabel(answerAccessibilityLabel(choice, isAnswer: isAnswer, isSelected: isSelected))
    }

    private func answerAccessibilityLabel(_ choice: String, isAnswer: Bool, isSelected: Bool) -> String {
        guard viewModel.showResult else { return choice }
        if isAnswer { return "\(choice), correct answer" }
        if isSelected { return "\(choice), your answer, incorrect" }
        return choice
    }

    // MARK: - Session Complete

    private var sessionCompleteView: some View {
        VStack(spacing: KanjiJourneyTheme.spacingL) {
            Spacer()
            Text("Session Complete!").font(KanjiJourneyTheme.headlineMedium).fontWeight(.bold)

            VStack(spacing: 12) {
                statRow("Cards Studied", "\(viewModel.questionNumber)")
                statRow("Correct", "\(viewModel.correctCount) / \(viewModel.questionNumber)")
                statRow("XP Earned", "+\(viewModel.sessionXp)")
            }
            .padding(20)
            .background(KanjiJourneyTheme.surface)
            .cornerRadius(KanjiJourneyTheme.radiusM)
            .padding(.horizontal, KanjiJourneyTheme.spacingM)

            Spacer()
            Button {
                viewModel.reset(); onBack()
            } label: {
                Text("Done").font(KanjiJourneyTheme.labelLarge).fontWeight(.bold)
                    .foregroundColor(.white).frame(maxWidth: .infinity).frame(height: 56)
                    .background(radicalColor).cornerRadius(KanjiJourneyTheme.radiusM)
            }
            .padding(.horizontal, KanjiJourneyTheme.spacingM)
            Spacer()
        }
    }

    // MARK: - Helpers

    private func errorContent(_ message: String) -> some View {
        VStack(spacing: KanjiJourneyTheme.spacingM) {
            Spacer()
            Text(message).font(KanjiJourneyTheme.bodyLarge).multilineTextAlignment(.center)
            Button("Go Back", action: onBack).buttonStyle(.bordered)
            Spacer()
        }.padding(KanjiJourneyTheme.spacingL)
    }

    private func statRow(_ label: String, _ value: String) -> some View {
        HStack {
            Text(label).font(KanjiJourneyTheme.bodyLarge).foregroundColor(KanjiJourneyTheme.onSurfaceVariant)
            Spacer()
            Text(value).font(KanjiJourneyTheme.bodyLarge).fontWeight(.bold)
        }
        .accessibilityElement(children: .combine)
    }
}
