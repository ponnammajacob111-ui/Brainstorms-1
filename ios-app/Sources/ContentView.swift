import SwiftUI

struct ContentView: View {
    private let appURL = URL(string: "https://ais-pre-z6hz6lmpwgj2y7yixzl3m6-1053810694829.asia-southeast1.run.app")!
    @State private var isLoading = true
    @State private var hasError = false
    @State private var reloadTrigger = 0

    var body: some View {
        ZStack(alignment: .top) {
            Color(red: 0.74, green: 0.23, blue: 0.16)
                .ignoresSafeArea(edges: .top)

            WebView(
                url: appURL,
                isLoading: $isLoading,
                hasError: $hasError,
                reloadTrigger: reloadTrigger
            )
            .ignoresSafeArea(edges: .bottom)

            if isLoading {
                ProgressView()
                    .progressViewStyle(LinearProgressViewStyle(tint: Color(red: 0.91, green: 0.48, blue: 0.08)))
                    .frame(maxWidth: .infinity)
                    .padding(.top, 0)
            }

            if hasError {
                VStack(spacing: 14) {
                    Spacer()
                    VStack(spacing: 12) {
                        Text("No Internet Connection")
                            .font(.headline)
                            .foregroundColor(.primary)
                        Text("Please check your Wi-Fi or mobile data and try again to open Brainstorms Education.")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                            .multilineTextAlignment(.center)
                        Button(action: {
                            hasError = false
                            isLoading = true
                            reloadTrigger += 1
                        }) {
                            Text("Try Again")
                                .font(.subheadline.bold())
                                .foregroundColor(.white)
                                .padding(.horizontal, 28)
                                .padding(.vertical, 12)
                                .background(Color(red: 0.91, green: 0.48, blue: 0.08))
                                .cornerRadius(12)
                        }
                    }
                    .padding(24)
                    .background(Color(.systemBackground))
                    .cornerRadius(20)
                    .shadow(color: .black.opacity(0.08), radius: 20, x: 0, y: 10)
                    .padding(.horizontal, 28)
                    Spacer()
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
                .background(Color(red: 1.0, green: 0.97, blue: 0.93))
            }
        }
    }
}
