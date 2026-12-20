using System;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Uceme.Model.Settings;

namespace Uceme.Library.Services;

public class VercelAiClient : IVercelAiClient
{
    private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNameCaseInsensitive = true };
    private readonly HttpClient httpClient;
    private readonly VercelAiSettings settings;
    private readonly ILogger<VercelAiClient> logger;

    public VercelAiClient(
        HttpClient httpClient,
        IOptions<VercelAiSettings> options,
        ILogger<VercelAiClient> logger)
    {
        this.httpClient = httpClient ?? throw new ArgumentNullException(nameof(httpClient));
        this.settings = options?.Value ?? throw new ArgumentNullException(nameof(options));
        this.logger = logger ?? throw new ArgumentNullException(nameof(logger));
    }

    public async Task<string> GenerateTextAsync(string prompt, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(prompt))
        {
            throw new ArgumentNullException(nameof(prompt));
        }

        string apiKey = this.settings.ApiKey?.Trim() ?? string.Empty;
        if (string.IsNullOrEmpty(apiKey))
        {
            throw new InvalidOperationException("Missing Vercel API key in configuration.");
        }

        using HttpRequestMessage request = this.BuildChatCompletionsRequest(apiKey, prompt);
        using HttpResponseMessage response = await this.httpClient.SendAsync(request, cancellationToken).ConfigureAwait(false);
        string responseContent = await response.Content.ReadAsStringAsync(cancellationToken).ConfigureAwait(false);

        if (!response.IsSuccessStatusCode)
        {
            this.logger.LogError("Vercel AI request failed with status {StatusCode}: {Response}", response.StatusCode, responseContent);
            throw new HttpRequestException($"Vercel AI request failed with status {response.StatusCode}");
        }

        return this.ParseGeneratedText(responseContent);
    }

    private static string? TryExtractFromChoices(JsonElement root)
    {
        if (!root.TryGetProperty("choices", out JsonElement choicesElement)
            || choicesElement.ValueKind != JsonValueKind.Array
            || choicesElement.GetArrayLength() == 0)
        {
            return null;
        }

        JsonElement firstChoice = choicesElement[0];
        if (firstChoice.TryGetProperty("message", out JsonElement messageElement)
            && messageElement.TryGetProperty("content", out JsonElement contentElement))
        {
            return contentElement.GetString() ?? string.Empty;
        }

        if (firstChoice.TryGetProperty("text", out JsonElement textElement))
        {
            return textElement.GetString() ?? string.Empty;
        }

        return null;
    }

    private static string? TryExtractFromOutput(JsonElement root)
    {
        if (!root.TryGetProperty("output", out JsonElement outputElement)
            || outputElement.ValueKind != JsonValueKind.Array
            || outputElement.GetArrayLength() == 0)
        {
            return null;
        }

        JsonElement first = outputElement[0];
        if (first.ValueKind == JsonValueKind.String)
        {
            return first.GetString() ?? string.Empty;
        }

        if (first.TryGetProperty("content", out JsonElement contentElement))
        {
            return contentElement.GetString() ?? string.Empty;
        }

        return null;
    }

    private HttpRequestMessage BuildChatCompletionsRequest(string apiKey, string prompt)
    {
        string model = string.IsNullOrWhiteSpace(this.settings.Model) ? "gpt-4o-mini" : this.settings.Model.Trim();
        string baseUrl = this.settings.BaseUrl?.ToString()?.TrimEnd('/') ?? "https://ai-gateway.vercel.sh/v1";

        HttpRequestMessage request = new(HttpMethod.Post, $"{baseUrl}/chat/completions");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", apiKey);
        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));

        request.Content = new StringContent(
            JsonSerializer.Serialize(
                new
                {
                    model,
                    messages = new[]
                    {
                        new
                        {
                            role = "user",
                            content = prompt,
                        },
                    },
                },
                JsonOptions),
            Encoding.UTF8,
            "application/json");

        return request;
    }

    private string ParseGeneratedText(string responseContent)
    {
        try
        {
            using JsonDocument document = JsonDocument.Parse(responseContent);
            JsonElement root = document.RootElement;

            string? choiceText = TryExtractFromChoices(root);
            if (choiceText is not null)
            {
                return choiceText;
            }

            if (root.TryGetProperty("result", out JsonElement resultElement))
            {
                return resultElement.GetString() ?? string.Empty;
            }

            string? outputText = TryExtractFromOutput(root);
            if (outputText is not null)
            {
                return outputText;
            }

            return responseContent;
        }
        catch (JsonException e)
        {
            this.logger.LogError(e, "Failed to parse Vercel AI response.");
            throw new HttpRequestException("Invalid AI response from Vercel API.", e);
        }
    }
}
