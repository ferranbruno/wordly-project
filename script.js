const form = document.getElementById("SearchForm")
const input = document.getElementById("wordInput")
const resultDiv = document.getElementById("result")
const message = document.getElementById("message")
const savedList = document.getElementById("savedList")
const clearAllBtn = document.getElementById("clearAll")

window.onload = loadSavedWords;

form.addEventListener("submit", function (e) {
    e.preventDefault();

    const word = input.value.trim();

    if(!word) {
        message.textContent = "Please enter a word!"
        return;
    }

    message.textContent = "Loading...";
    resultDiv.innerHTML = "";
    fetchWord(word);
});


function fetchWord(word) {
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`)
    .then((response) => {
        if (!response.ok) {
            throw new Error("Word not found");
        }
        return response.json();
    })
    .then((data) => {
        displayResult(data);
        message.textContent = "";
    })
    .catch((error) => {
        message.textContent = error.message;
    })
}


function displayResult(data) {
    const word = data[0].word;
    const phonetic = data[0].phonetic || "Not Available"
    const audioSrc =
     data[0].phonetics.find(p => p.audio)?.audio || "";
    const partOfSpeech = data[0].meanings[0].partOfSpeech;
    const definition =
   data[0].meanings[0].definitions[0].definition || "No definition available"
    const synonyms = data[0].meanings[0].synonyms || [];

    resultDiv.innerHTML= `
    <h2>${word}</h2>
     
    <div class="info">
    <p><strong>Pronunciation:</strong> ${phonetic}</p>
    <p><strong>Part of Speech:</strong> ${partOfSpeech}</p>
    <p><strong>Definition:</strong> ${definition}</p>
    <p><strong>Synonyms:</strong>
       ${synonyms.length ? synonyms.join(", ") : "None"}</p>
     </div>
      ${audioSrc ? `<button onclick="playAudio('${audioSrc}')">Listen to Pronunciation</button>` : ""}
      <button onclick="saveWord('${word}')">Save word</button>`;
}

function saveWord(word) {
    let words = 
    JSON.parse(localStorage.getItem("savedWords")) || [];

    if(!words.includes(word)) {
        words.push(word);
        localStorage.setItem("savedWords",
     JSON.stringify(words));
         loadSavedWords();
    }
} 

function loadSavedWords() {
    const words =
    JSON.parse(localStorage.getItem("savedWords")) || [];

    savedList.innerHTML = "";

    words.forEach((word, index)  => {
        const li = document.createElement("li");

        li.innerHTML = `
        ${word}
        <button class="delete-btn">&times</button>`;
         

        li.addEventListener("click", () => {
            input.value = word;
            fetchWord(word);
        });

     
    li.querySelector(".delete-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        removeWord(index);
    });

    savedList.appendChild(li);
  });
}

clearAllBtn.addEventListener("click", () => {
    localStorage.removeItem("savedWords");

    savedList.innerHTML = "";
    resultDiv.innerHTML = "";
    message.textContent = "";
    input.value = "";
})

function removeWord(index) {
    let words =
  JSON.parse(localStorage.getItem("savedWords"))  || [];

   words.splice(index, 1);

   localStorage.setItem("savedWords",
    JSON.stringify(words));

    loadSavedWords();
}

function playAudio(src) {
    const audio = new Audio(src);
    audio.play();
}


