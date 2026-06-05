use serde::{Deserialize, Serialize};
use serde_json::Value;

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
}

#[derive(Debug, Serialize)]
struct UpstreamChatRequest<'a> {
    model: &'a str,
    messages: &'a [ChatMessage],
    #[serde(skip_serializing_if = "Option::is_none")]
    temperature: Option<f32>,
    #[serde(rename = "max_tokens", skip_serializing_if = "Option::is_none")]
    max_tokens: Option<u32>,
}

#[derive(Debug, Deserialize)]
struct UpstreamChatChoice {
    index: u32,
    message: ChatMessage,
    #[serde(rename = "finish_reason")]
    finish_reason: Option<String>,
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
    };

    let response = reqwest::Client::new()
        .post(&endpoint)
        .bearer_auth(api_key)
        .json(&upstream_request)
        .send()
        .await
        .map_err(|err| format!("Failed to reach model provider: {err}"))?;

    let status = response.status();
    let body = response
        .text()
        .await
        .map_err(|err| format!("Failed to read model response: {err}"))?;

    if !status.is_success() {
        return Err(format!(
            "Model provider returned {status} while calling {endpoint}: {body}"
        ));
    }

    let upstream = serde_json::from_str::<UpstreamChatCompletionResponse>(&body)
        .map_err(|err| format!("Failed to parse model response: {err}"))?;

    Ok(ChatCompletionResponse {
        id: upstream.id,
        model: upstream.model,
        choices: upstream
            .choices
            .into_iter()
            .map(|choice| ChatChoice {
                index: choice.index,
                message: choice.message,
                finish_reason: choice.finish_reason,
            })
            .collect(),
        usage: upstream.usage,
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![chat_completion])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
