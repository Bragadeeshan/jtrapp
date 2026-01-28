// Grab elements from the HTML using their IDs
const voiceSelect = document.getElementById("voiceSelect");
const jokeBtn = document.getElementById("jokeBtn");
const jokeText = document.getElementById("jokeText");
let voices = [];
let selectedVoice = null;

function loadVoices() {
  voices = speechSynthesis.getVoices();
  voiceSelect.innerHTML = "";
  voices.forEach(voice => {
    const option = document.createElement("option");
    option.textContent = `${voice.name} (${voice.lang})`;
    option.value = voice.name;
    voiceSelect.appendChild(option);
  });
}
loadVoices();
if (speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = loadVoices;
}

selectedVoice = find((v)=>v.lang.toLowerCase().startsWith('en')) || null;

voiceSelect.addEventListener("change", () => {
  const selectedVoiceName = voiceSelect.value;
  selectedVoice = voices.find(voice => voice.name === selectedVoiceName);
});

function speak(){
    if (speechSynthesis.speaking) {
        speechSynthesis.cancel();
    }

    if (jokeText.textContent.trim() === "") return;
    const utterance = new SpeechSynthesisUtterance(jokeText.textContent);
    if (selectedVoice){
        utterance.voice = selectedVoice;
    }
    speechSynthesis.speak(utterance);
   
}

async function fetchJoke() {
    const url = "https://official-joke-api.appspot.com/jokes/random";

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const jokeData = await response.json();

    if(jokeData.error){
        throw new Error(`API error! message: ${jokeData.error}`);
    }

    if (jokeData.type === "single") {
        return jokeData.joke;
    }else {
        return `${jokeData.setup} ${jokeData.punchline}`;
    }
}

// A simple test joke for Step 1 (we’ll replace with a real API later)
const TEST_JOKE = "Why do JavaScript developers wear glasses? Because they don’t C#.";

// When the button is clicked, show a joke on the screen
jokeBtn.addEventListener("click", async () => {
  jokeBtn.disabled = true;
  jokeBtn.textContent = "Loading...";
    jokeText.textContent = "Loading joke...";
    try {
        const joke = await fetchJoke();
        jokeText.textContent = joke;
        speak(joke);
    } catch (error) {
        jokeText.textContent = "Sorry, failed to fetch a joke.";
        console.error("Error fetching joke:", error);
    } finally{
        jokeBtn.disabled = false;
        jokeBtn.textContent = "Tell me a joke";
    }

    
});


document.addEventListener("keydown", async (event) => {
    if(event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA' || event.target.tagName === 'SELECT') return;
if(event.key.toLowerCase()=== "j"){
    if(event.repeat) return;
    jokeBtn.click();
}

});

const speakBtn = document.getElementById("speakBtn");
const statusText = document.getElementById("statusText");
const speechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;

if (!speechRecognition) {
    speakBtn.disabled = true;
    statusText.textContent = "Speech Recognition not supported in this browser.";
}else{
    recognition = new speechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    recognition.onstart = () => {
        statusText.textContent = "Listening for 'Tell me a joke'...";
        speakBtn.disabled = true;
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript.trim().toLowerCase();
        if (transcript.includes("tell me a joke")) {
            jokeBtn.click();
        }
    };  
    recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
    };

    recognition.onend = () => {
        statusText.textContent = "";
        speakBtn.disabled = false;
    };
}

speakBtn.addEventListener("click", () => {
    if (recognition) {
        recognition.start();
    }});  