use serde::{Deserialize, Serialize};
use serde_json::Value;

const KEYRING_SERVICE: &str = "com.effie.fdedashboard";
const KEYRING_API_KEY_USER: &str = "model-api-key";

fn keyring_entry() -> Result<keyring::Entry, String> {
    keyring::Entry::new(KEYRING_SERVICE, KEYRING_API_KEY_USER)
        .map_err(|err| format!("Failed to open macOS Keychain entry: {err}"))
}

#[derive(Debug, Deserialize, Serialize)]
struct ChatMessage {
    role: String,
    content: String,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
struct ChatCompletionRequest {
    base_url: String,
    api_key: String,
    model: String,
    messages: Vec<ChatMessage>,
    temperature: Option<f32>,
    max_tokens: Option<u32>,
    response_format: Option<Value>,
}

#[derive(Debug, Serialize)]
struct UpstreamChatRequest<'a> {
    model: &'a str,
    messages: &'a [ChatMessage],
    #[serde(skip_serializing_if = "Option::is_none")]
    temperature: Option<f32>,
    #[serde(rename = "max_tokens", skip_serializing_if = "Option::is_none")]
    max_tokens: Option<u32>,
    #[serde(rename = "response_format", skip_serializing_if = "Option::is_none")]
    response_format: Option<&'a Value>,
}

#[derive(Debug, Deserialize)]
struct UpstreamChatChoice {
    index: Option<u32>,
    message: Option<UpstreamChatMessage>,
    #[serde(rename = "finish_reason")]
    finish_reason: Option<String>,
    error: Option<UpstreamChoiceError>,
}

#[derive(Debug, Deserialize)]
struct UpstreamChatMessage {
    role: Option<String>,
    content: Option<String>,
}

#[derive(Debug, Deserialize)]
struct UpstreamChoiceError {
    code: Option<Value>,
    message: Option<String>,
    metadata: Option<Value>,
}

#[derive(Debug, Deserialize)]
struct UpstreamChatCompletionResponse {
    id: Option<String>,
    model: Option<String>,
    choices: Vec<UpstreamChatChoice>,
    usage: Option<Value>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct ChatChoice {
    index: u32,
    message: ChatMessage,
    finish_reason: Option<String>,
}

#[derive(Debug, Serialize)]
struct ChatCompletionResponse {
    id: Option<String>,
    model: Option<String>,
    choices: Vec<ChatChoice>,
    usage: Option<Value>,
}

fn build_chat_completions_endpoint(base_url: &str) -> String {
    let base_url = base_url.trim().trim_end_matches('/');

    if base_url.ends_with("/chat/completions") {
        return base_url.to_string();
    }

    if base_url.ends_with("/v1") {
        return format!("{base_url}/chat/completions");
    }

    if base_url.ends_with("/api") {
        return format!("{base_url}/v1/chat/completions");
    }

    if base_url == "https://openrouter.ai" || base_url == "http://openrouter.ai" {
        return format!("{base_url}/api/v1/chat/completions");
    }

    format!("{base_url}/v1/chat/completions")
}

fn is_openrouter_endpoint(endpoint: &str) -> bool {
    endpoint.starts_with("https://openrouter.ai/") || endpoint.starts_with("http://openrouter.ai/")
}

fn summarize_choice_error(index: u32, error: &UpstreamChoiceError) -> String {
    let code = error
        .code
        .as_ref()
        .map(Value::to_string)
        .unwrap_or_else(|| "unknown".to_string());
    let message = error
        .message
        .as_deref()
        .unwrap_or("No upstream choice error message.");

    match &error.metadata {
        Some(metadata) => format!("choice {index} error {code}: {message}; metadata: {metadata}"),
        None => format!("choice {index} error {code}: {message}"),
    }
}

fn summarize_provider_error(status: reqwest::StatusCode, endpoint: &str, body: &str) -> String {
    let parsed = serde_json::from_str::<Value>(body).ok();
    let summary = parsed
        .as_ref()
        .and_then(|value| value.get("error"))
        .and_then(|error| {
            let message = error.get("message").and_then(Value::as_str);
            let code = error.get("code").map(Value::to_string);

            match (code, message) {
                (Some(code), Some(message)) => Some(format!("error {code}: {message}")),
                (None, Some(message)) => Some(message.to_string()),
                _ => None,
            }
        })
        .unwrap_or_else(|| body.to_string());

    format!("Model provider returned {status} while calling {endpoint}: {summary}")
}

#[tauri::command]
async fn chat_completion(request: ChatCompletionRequest) -> Result<ChatCompletionResponse, String> {
    let base_url = request.base_url.trim().trim_end_matches('/');
    let api_key = request.api_key.trim();

    if base_url.is_empty() {
        return Err("Base URL is required.".to_string());
    }

    if api_key.is_empty() {
        return Err("API key is required.".to_string());
    }

    if request.model.trim().is_empty() {
        return Err("Model is required.".to_string());
    }

    if request.messages.is_empty() {
        return Err("At least one message is required.".to_string());
    }

    let endpoint = build_chat_completions_endpoint(base_url);

    let upstream_request = UpstreamChatRequest {
        model: request.model.trim(),
        messages: &request.messages,
        temperature: request.temperature,
        max_tokens: request.max_tokens,
        response_format: request.response_format.as_ref(),
    };

    let client = reqwest::Client::new();
    let mut request_builder = client
        .post(&endpoint)
        .bearer_auth(api_key)
        .header("User-Agent", "Pixel-Knowledge-Lab/0.1")
        .json(&upstream_request);

    if is_openrouter_endpoint(&endpoint) {
        request_builder = request_builder
            .header("HTTP-Referer", "https://pixel-knowledge-lab.local")
            .header("X-OpenRouter-Title", "Pixel Knowledge Lab");
    }

    let response = request_builder
        .send()
        .await
        .map_err(|err| format!("Failed to reach model provider at {endpoint}: {err}"))?;

    let status = response.status();
    let body = response
        .text()
        .await
        .map_err(|err| format!("Failed to read model response: {err}"))?;

    if !status.is_success() {
        return Err(summarize_provider_error(status, &endpoint, &body));
    }

    let upstream = serde_json::from_str::<UpstreamChatCompletionResponse>(&body)
        .map_err(|err| format!("Failed to parse model response: {err}"))?;

    let mut choices = Vec::new();
    for choice in upstream.choices {
        let index = choice.index.unwrap_or(0);
        let role = choice
            .message
            .as_ref()
            .and_then(|message| message.role.clone())
            .unwrap_or_else(|| "assistant".to_string());
        let content = choice.message.and_then(|message| message.content);

        if content.as_deref().unwrap_or("").trim().is_empty() {
            if let Some(error) = choice.error.as_ref() {
                return Err(summarize_choice_error(index, error));
            }
        }

        choices.push(ChatChoice {
            index,
            message: ChatMessage {
                role,
                content: content.unwrap_or_default(),
            },
            finish_reason: choice.finish_reason,
        });
    }

    Ok(ChatCompletionResponse {
        id: upstream.id,
        model: upstream.model,
        choices,
        usage: upstream.usage,
    })
}

#[tauri::command]
fn load_api_key() -> Result<String, String> {
    let entry = keyring_entry()?;
    match entry.get_password() {
        Ok(password) => Ok(password),
        Err(keyring::Error::NoEntry) => Ok(String::new()),
        Err(err) => Err(format!("Failed to read API key from macOS Keychain: {err}")),
    }
}

#[tauri::command]
fn save_api_key(api_key: String) -> Result<(), String> {
    let entry = keyring_entry()?;
    if api_key.is_empty() {
        match entry.delete_credential() {
            Ok(()) => Ok(()),
            Err(keyring::Error::NoEntry) => Ok(()),
            Err(err) => Err(format!("Failed to clear API key from macOS Keychain: {err}")),
        }
    } else {
        entry
            .set_password(&api_key)
            .map_err(|err| format!("Failed to save API key to macOS Keychain: {err}"))
    }
}

#[tauri::command]
fn clear_api_key() -> Result<(), String> {
    let entry = keyring_entry()?;
    match entry.delete_credential() {
        Ok(()) => Ok(()),
        Err(keyring::Error::NoEntry) => Ok(()),
        Err(err) => Err(format!("Failed to clear API key from macOS Keychain: {err}")),
    }
}

#[cfg(test)]
mod tests {
    use super::build_chat_completions_endpoint;

    #[test]
    fn builds_openrouter_endpoints() {
        assert_eq!(
            build_chat_completions_endpoint("https://openrouter.ai"),
            "https://openrouter.ai/api/v1/chat/completions"
        );
        assert_eq!(
            build_chat_completions_endpoint("https://openrouter.ai/api"),
            "https://openrouter.ai/api/v1/chat/completions"
        );
        assert_eq!(
            build_chat_completions_endpoint("https://openrouter.ai/api/v1"),
            "https://openrouter.ai/api/v1/chat/completions"
        );
        assert_eq!(
            build_chat_completions_endpoint("https://openrouter.ai/api/v1/chat/completions"),
            "https://openrouter.ai/api/v1/chat/completions"
        );
    }

    #[test]
    fn builds_generic_openai_compatible_endpoints() {
        assert_eq!(
            build_chat_completions_endpoint("https://api.openai.com"),
            "https://api.openai.com/v1/chat/completions"
        );
        assert_eq!(
            build_chat_completions_endpoint("https://api.openai.com/v1"),
            "https://api.openai.com/v1/chat/completions"
        );
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            chat_completion,
            load_api_key,
            save_api_key,
            clear_api_key
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
