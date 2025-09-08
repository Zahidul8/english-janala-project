/* ============================================================
   Utility Functions
   ============================================================ */

// Remove "active" class from all lesson buttons
const removeActive = () => {
    const allBtn = document.getElementsByClassName('load-btn');
    for (let btn of allBtn) {
        btn.classList.remove('active');
    }
}

// Show / Hide loading spinner & words section
const manageLoading = (status) => {
    if (status === true) {
        document.getElementById('loading-container').classList.remove('hidden');
        document.getElementById('words-section').classList.add('hidden');
    } else {
        document.getElementById('words-section').classList.remove('hidden');
        document.getElementById('loading-container').classList.add('hidden');
    }
}

// pronounceWord function 
function pronounceWord(word) {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-EN"; // English
  window.speechSynthesis.speak(utterance);
}

// Generate HTML for synonyms list
const displaySynonyms = (arr) => {
    const allSynonyms = arr.map((element) => {
        return `<span class=" btn btn-soft bg-[#EDF7FF] ">${element}</span>`
    });
    return allSynonyms.join(" ");
}


/* ============================================================
   Lesson Loading & Display
   ============================================================ */

// Fetch all lessons and render them
const loadLessons = () => {
    fetch('https://openapi.programming-hero.com/api/levels/all')
        .then(res => res.json())
        .then(lessons => displayLessons(lessons.data))
}

loadLessons(); // Call lessons loader on page load

// Display lesson buttons
const displayLessons = (lessons) => {
    const lessonContainer = document.getElementById('lesson-container');
    for (let lesson of lessons) {
        const div = document.createElement('div');
        div.innerHTML = `
            <button id="load-btn-${lesson.level_no}" 
                onclick="loadWords(${lesson.level_no})" 
                class="btn btn-outline btn-primary load-btn">
                <i class="fa-solid fa-book-open"></i> Lesson - ${lesson.level_no}
            </button>
        `;
        lessonContainer.appendChild(div);
    }
}


/* ============================================================
   Word Loading & Display
   ============================================================ */

// Fetch words by lesson id
const loadWords = (id) => {
    manageLoading(true); // Show loader
    const url = `https://openapi.programming-hero.com/api/level/${id}`;
    fetch(url)
        .then(res => res.json())
        .then(words => {
            removeActive();
            document.getElementById(`load-btn-${id}`).classList.add('active');
            displayWords(words.data);
        })
}

// Display words in the lesson
const displayWords = (words) => {
    const wordsContainer = document.getElementById('words-container');
    wordsContainer.innerHTML = "";

    // Handle case: no words found
    if (words.length === 0) {
        wordsContainer.innerHTML = `
            <div class="text-center font-bangla space-y-[12px] col-span-full my-[64px]">   
                <img class="mx-auto" src="./assets/alert-error.png" alt="">
                <p class="text-[#79716B] text-[14px]">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
                <h1 class="lesson-title font-medium">নেক্সট Lesson এ যান</h1>
            </div>
        `;
        manageLoading(false);
        return;
    }

    // Render word cards
    for (let word of words) {
        const div = document.createElement('div');
        div.innerHTML = `
            <div class="bg-white rounded-[12px] p-[56px] text-center h-full">
                <div class="space-y-6">
                    <h1 class="word-heading font-bold">${word.word ? word.word : "কোন word পাওয়া যায়নি"}</h1>
                    <p class="word-sub-heading font-medium">Meaning /Pronounciation</p>
                    <h2 class="word-heading font-semibold font-bangla">
                        "${word.meaning ? word.meaning : "কোন meaning পাওয়া যায়নি"} / 
                        ${word.pronunciation ? word.pronunciation : "কোন pronunciation পাওয়া যায়নি"}"
                    </h2>
                </div>
                <div class="flex justify-between items-center mt-[56px]">
                    <button onclick="loadDetails(${word.id})" class="btn btn-soft btn-primary">
                        <i class="fa-solid fa-circle-info "></i>
                    </button>
                    <button onclick = "pronounceWord('${word.word}')" class="btn btn-soft btn-primary">
                        <i class="fa-solid fa-volume-high "></i>
                    </button>
                </div>
            </div>      
        `;
        wordsContainer.append(div);
    }

    manageLoading(false); // Hide loader
}


/* ============================================================
   Word Details Modal
   ============================================================ */

// Fetch details for a specific word
const loadDetails = (id) => {
    const url = `https://openapi.programming-hero.com/api/word/${id}`;
    fetch(url)
        .then(res => res.json())
        .then(details => displayDetails(details.data))
}

// Display word details inside modal
const displayDetails = (details) => {
    const detailsContainer = document.getElementById('details-container');
    detailsContainer.innerHTML = `
        <div class="space-y-7">
            <h1 class="text-[28px] font-semibold font-bangla">
                ${details.word} (<i class="fa-solid fa-microphone-lines"></i> :${details.pronunciation})
            </h1>
            <div>
                <p class="text-[20px] font-semibold">Meaning</p>
                <p class="text-[20px] font-semibold font-bangla">${details.meaning}</p>
            </div>
            <div>
                <p class="text-[20px] font-semibold">Example</p>
                <p class="text-[20px] ">${details.sentence}</p>
            </div>
            <div>
                <p class="text-[20px] font-medium font-bangla">সমার্থক শব্দ গুলো</p>
                <div>${displaySynonyms(details.synonyms)}</div>
            </div>
        </div>
    `;
    document.getElementById('word_modal').showModal();
}


/* ============================================================
   Search Feature
   ============================================================ */

// Search button click event
document.getElementById('search-btn')
    .addEventListener('click', () => {
        
        removeActive(); // remove active lesson button highlight
        const input = document.getElementById('input-data');
        const searchWord = input.value.trim().toLowerCase();

        // Prevent search if input is empty
        if (!input.value) {
            return;
        }

        manageLoading(true); // Show loader
        
        // Fetch all words and filter them
        fetch('https://openapi.programming-hero.com/api/words/all')
            .then(res => res.json())
            .then(words => {
                const allWords = words.data;
                const filteredWords = allWords.filter((word => {
                    return word.word.toLowerCase().includes(searchWord);
                }));
                input.value = "";

                displayWords(filteredWords);
                manageLoading(false);
            })
            .catch(err => {
                console.error("Search failed:", err);
                manageLoading(false); 
            })
    })
