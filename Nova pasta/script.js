document.addEventListener('DOMContentLoaded', () => {

    // --- Elementos do DOM ---
    const textToSpeakInput = document.getElementById('text-to-speak');
    const voiceSelect = document.getElementById('voice-select');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeValueSpan = document.getElementById('volume-value');
    const pitchSlider = document.getElementById('pitch-slider');
    const pitchValueSpan = document.getElementById('pitch-value');
    const rateSlider = document.getElementById('rate-slider');
    const rateValueSpan = document.getElementById('rate-value');
    const speakBtn = document.getElementById('speak-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resumeBtn = document.getElementById('resume-btn');
    const stopBtn = document.getElementById('stop-btn');
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    const closeMessageBtn = document.getElementById('close-message-btn');

    // --- Variáveis da API de Fala ---
    const synth = window.speechSynthesis;
    let utterance = new SpeechSynthesisUtterance();
    let voices = [];

    // --- Funções de Manipulação da UI ---

    /**
     * Exibe uma caixa de mensagem modal.
     * @param {string} message - A mensagem a ser exibida.
     */
    function showMessage(message) {
        messageText.textContent = message;
        messageBox.style.display = 'flex';
    }

    /**
     * Esconde a caixa de mensagem modal.
     */
    function hideMessage() {
        messageBox.style.display = 'none';
    }

    /**
     * Popula a lista de vozes disponíveis no select.
     */
    function populateVoiceList() {
        voices = synth.getVoices().sort((a, b) => a.name.localeCompare(b.name));

        voiceSelect.innerHTML = ''; // Limpa as opções existentes

        if (voices.length === 0) {
            const option = document.createElement('option');
            option.textContent = 'Nenhuma voz disponível';
            voiceSelect.appendChild(option);
            speakBtn.disabled = true;
            showMessage('Nenhuma voz de fala encontrada no seu navegador. Por favor, verifique as configurações do seu sistema.');
            return;
        }

        let defaultVoice = null;
        voices.forEach((voice) => {
            const option = document.createElement('option');
            option.textContent = `${voice.name} (${voice.lang})`;
            option.value = voice.name;
            voiceSelect.appendChild(option);

            // Tenta encontrar uma voz em português como padrão
            if (voice.lang.startsWith('pt-') && !defaultVoice) {
                defaultVoice = voice;
            }
        });

        // Define a voz padrão se encontrada, caso contrário usa a primeira da lista
        if (defaultVoice) {
            utterance.voice = defaultVoice;
            voiceSelect.value = defaultVoice.name;
        } else {
            utterance.voice = voices[0];
            voiceSelect.value = voices[0].name;
        }

        speakBtn.disabled = false; // Habilita o botão de falar
    }

    /**
     * Atualiza o estado dos botões de reprodução.
     * @param {boolean} speaking - True se a fala estiver ativa.
     * @param {boolean} paused - True se a fala estiver pausada.
     */
    function updateButtonStates(speaking, paused = false) {
        speakBtn.disabled = speaking;
        pauseBtn.disabled = !speaking || paused;
        resumeBtn.disabled = !paused;
        stopBtn.disabled = !speaking && !paused;
    }

    // --- Funções de Reprodução de Fala ---

    function speakText() {
        if (synth.speaking) {
            showMessage('Já estou falando. Por favor, pare a fala atual antes de iniciar uma nova.');
            return;
        }

        const text = textToSpeakInput.value.trim();
        if (text === '') {
            showMessage('Por favor, digite algum texto para eu falar.');
            return;
        }

        if (voices.length === 0) {
            showMessage('Nenhuma voz disponível para falar.');
            return;
        }

        utterance.text = text;
        utterance.volume = parseFloat(volumeSlider.value);
        utterance.pitch = parseFloat(pitchSlider.value);
        utterance.rate = parseFloat(rateSlider.value);

        // Define a voz selecionada
        const selectedVoiceName = voiceSelect.value;
        const selectedVoice = voices.find(voice => voice.name === selectedVoiceName);
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        } else {
             showMessage('Voz selecionada não encontrada. Usando voz padrão.');
             utterance.voice = voices[0]; // Fallback para a primeira voz
        }

        synth.speak(utterance);
        updateButtonStates(true);
    }

    function pauseSpeech() {
        if (synth.speaking && !synth.paused) {
            synth.pause();
            updateButtonStates(true, true);
            showMessage('Fala pausada.');
        } else {
            showMessage('Nenhuma fala ativa para pausar.');
        }
    }

    function resumeSpeech() {
        if (synth.paused) {
            synth.resume();
            updateButtonStates(true, false);
            showMessage('Fala retomada.');
        } else {
            showMessage('Nenhuma fala pausada para retomar.');
        }
    }

    function stopSpeech() {
        if (synth.speaking || synth.paused) {
            synth.cancel();
            updateButtonStates(false);
            showMessage('Fala parada.');
        } else {
            showMessage('Nenhuma fala ativa para parar.');
        }
    }

    // --- Event Listeners ---
    synth.addEventListener('voiceschanged', populateVoiceList);
    voiceSelect.addEventListener('change', () => {
        const selectedVoiceName = voiceSelect.value;
        utterance.voice = voices.find(voice => voice.name === selectedVoiceName);
    });

    volumeSlider.addEventListener('input', (e) => {
        utterance.volume = parseFloat(e.target.value);
        volumeValueSpan.textContent = `${Math.round(e.target.value * 100)}%`;
    });

    pitchSlider.addEventListener('input', (e) => {
        utterance.pitch = parseFloat(e.target.value);
        pitchValueSpan.textContent = e.target.value;
    });

    rateSlider.addEventListener('input', (e) => {
        utterance.rate = parseFloat(e.target.value);
        rateValueSpan.textContent = e.target.value;
    });

    speakBtn.addEventListener('click', speakText);
    pauseBtn.addEventListener('click', pauseSpeech);
    resumeBtn.addEventListener('click', resumeSpeech);
    stopBtn.addEventListener('click', stopSpeech);

    utterance.onstart = () => {
        updateButtonStates(true, false);
    };

    utterance.onend = () => {
        updateButtonStates(false);
    };

    utterance.onerror = (event) => {
        console.error('SpeechSynthesisUtterance.onerror', event);
        showMessage(`Erro na fala: ${event.error}`);
        updateButtonStates(false);
    };

    closeMessageBtn.addEventListener('click', hideMessage);
    messageBox.addEventListener('click', (e) => {
        if (e.target === messageBox) {
            hideMessage();
        }
    });

    // --- Inicialização ---
    // A API pode demorar para carregar as vozes, então a inicialização
    // deve ocorrer tanto no 'DOMContentLoaded' quanto no 'voiceschanged'
    if (synth.getVoices().length > 0) {
        populateVoiceList();
    }
    updateButtonStates(false);

});