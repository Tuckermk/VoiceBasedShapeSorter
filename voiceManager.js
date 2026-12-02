
const recognition = new SpeechRecognition();

recognition.processLocally = true;
recognition.continuous = true; //continous input or not
recognition.lang = "en-US"; //the language it uses
recognition.interimResults = true; //Does it send results as they come (true) or just at the end (false)
recognition.maxAlternatives = 1;


const diagnostic = document.querySelector(".output");
const bg = document.querySelector("html");
const hints = document.querySelector(".hints");
const startBtn = document.querySelector("#startBtn");
const stopBtn = document.querySelector("#stopBtn");



startBtn.onclick = () => {
  recognition.start();
  console.log("Ready to receive command.");
};
stopBtn.onclick = () => {
  recognition.stop();
  console.log("Done recieving");
};

let word = " ";
let command = " ";
recognition.onresult = (event) => {
  
  let result = event.results[event.results.length-1][0].transcript.split(' ')
  let finalResult = result[result.length-1]
  console.log(finalResult)
  word += finalResult + " ";
  diagnostic.textContent = `Result received: ${word}.`;
  //console.log(`Confidence: ${event.results[0][0].confidence}`);
  command = finalResult;
};

export {command}