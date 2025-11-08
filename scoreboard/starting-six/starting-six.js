var currentPlayer = 0;
const templateConfigFilePath = "../starting-six/template-config.json";
var templateConfig;

/**
 * grid area definitions to manage animations
 */
const gridAreas = {
    'logoTeam': '1 / 1 / 4 / 6',
    'upcoming': '5 / 1 / 8 / 4',
    'position1': '5 / 13 / 8 / 16',
    'position2': '2 / 12 / 5 / 15',
    'position3': '2 / 9 / 5 / 12',
    'position4': '2 / 6 / 5 / 9',
    'position5': '5 / 5 / 8 / 8',
    'position6': '5 / 9 / 8 / 12',
    'positionL': '5 / 1 / 8 / 4',
}

// const sampleLogoURL = 'http://localhost:8888/volleyshow/scoreboard/current/assets/img/logo-1.png';
// const samplePlayerPhotoURL = 'http://localhost:8888/volleyshow/scoreboard/current/assets/img/player-sample-2.png';
// const samplePlayerPhotoURL_SVG = 'http://localhost:8888/volleyshow/scoreboard/current/assets/img/player-svg.svg';

var localCurrentStep = -1;

// Fetch the JSON data
function fetchTemplateConfigFromFile(){
    const jsonFilePath = '/volleyshow/scoreboard/current/template-config.json';
    fetch(jsonFilePath)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        // Assign the JSON data to the variable
        templateConfig = data;
    
        // Now you can use 'templateConfig' with the JSON data
        console.log(templateConfig);
      })
      .catch((error) => {
        console.error('Error:', error);
      });
}

function fetchTemplateConfigFromAPI(){
    // Create a new XMLHttpRequest object
    const xhr = new XMLHttpRequest();

    // Configure the GET request
    xhr.open('GET', '/volleyshow/getTemplateConfig?templateName=' + 'starting-six', true);

    // Set up an event listener for when the request is complete
    xhr.onload = function () {
    if (xhr.status === 200) {
        // Request was successful, handle the response
        const response = JSON.parse(xhr.responseText);
        templateConfig = response;
        
        checkAndUpdateStep();
        
        console.log('Response:', response);
    } else {
        // Request failed
        console.error('Request failed with status:', xhr.status);
    }
    };

    // Set up an event listener for handling network errors
    xhr.onerror = function () {
    console.error('Network error occurred');
    };

    // Send the GET request
    xhr.send();
}


// Animate the player that's in the 'upcoming' grid area
async function animiatePlayerAndMove(position) {
    return new Promise((resolve) => {
        var animationDuration = 2;
        animateSelectorToGridAreaInDuration('.s6-upcoming', gridAreas["position" + position], animationDuration);
        // Perform an action after 2 seconds
        setTimeout(function () {
            placeSelectorToGridArea('s6-upcoming', 's6-position-' + position);
            resolve();
        }, animationDuration * 1000); // 2000 milliseconds (2 seconds)
    });
}

/**
 * Animate an element identified by 'selector' to the destination 'gridArea', in 'duration' seconds
 * @param selector 
 * @param gridArea 
 * @param duration 
 */
function animateSelectorToGridAreaInDuration(selector, gridArea, duration) {
    var element = document.querySelector(selector);
    var currentGridArea = element.style['grid-area'];
    var destinationGridArea = gridArea;

    const {
        top: top1,
        left: left1
    } = element.getBoundingClientRect();
    element.style.transition = duration + 's';
    element.style['grid-area'] = destinationGridArea;
    const {
        top: top2,
        left: left2
    } = element.getBoundingClientRect();

    element.style['grid-area'] = currentGridArea;

    setTimeout(() => {
        element.style.transition = 'auto';
        element.style['grid-area'] = destinationGridArea;
        element.style.top = 0;
        element.style.left = 0;
    }, 2 * 1000);

    element.style.left = (left2 - left1) + 'px';
    element.style.top = (top2 - top1) + 'px';
}

/**
 * Change the actual gridArea of teh element contained in the 'originGridArea' to the 'destinationGridArea'
 * This is used after the animation to fix the position
 * 
 * @param originGridArea 
 * @param destinationGridArea 
 */
function placeSelectorToGridArea(originGridArea, destinationGridArea) {
    var element = document.querySelector("." + originGridArea);
    element.classList.add(destinationGridArea);
    element.classList.remove(originGridArea);
}


async function processPlayer(currentPlayer) {

    console.log(currentPlayer);
    // players.forEach(async (player) => {
    const player = players[currentPlayer];
    const playerCard = document.createElement('div'); // Create a div element
    playerCard.className = 's6-upcoming'; // Set the class name
    playerCard.textContent = `${player.name} ${player.position}`; // Set the text content

    // Append the player div as a child of the container
    const container = document.querySelector('.s6-container');
    container.appendChild(playerCard);

    await animiatePlayerAndMove(player.position);
    //});

    console.log(currentPlayer);
    console.log('Player processed');
}

async function processStep() {
    console.log(templateConfig.currentStep);

    //TODO: Contempla caso reset

    const currentStepItem = templateConfig.steps[templateConfig.currentStep]
    switch (currentStepItem.type) {
        case 'team':
            // Remove everything from logo and players positions
            // Get all elements with the specified class names
            const elementsToDelete = document.querySelectorAll('.s6-position-1, .s6-position-2, .s6-position-3, .s6-position-4, .s6-position-5, .s6-position-6, .s6-position-L, .s6-team, .s6-team-text');
            // Loop through the elements and remove them
            elementsToDelete.forEach((element) => {
                element.remove();
            });

            // Create logo HTML element
            const teamTextDiv = document.createElement('div');
            teamTextDiv.className = 's6-team-text';
            teamTextDiv.textContent = currentStepItem.name;
            
            const teamDiv = document.createElement('div');
            teamDiv.className = 's6-team';
            //teamDiv.textContent = ".";
            teamDiv.style.width = '100%';
            teamDiv.style.height = '100%';
            teamDiv.style.backgroundImage = "url('" + currentStepItem.teamLogo + "')";
            teamDiv.style.backgroundSize = 'contain';
            teamDiv.style.backgroundRepeat = 'no-repeat';
            teamDiv.style.backgroundPosition = 'center';
            teamDiv.style.mixBlendMode = 'multiply';

            // Append it hidden
            // Show it so that it animates given the css
            document.querySelector('.s6-logo-team').appendChild(teamDiv);
            document.querySelector('.s6-logo-team').appendChild(teamTextDiv);

            break;

        case 'player':
            // Create player and place it in upcoming
            // Wait 2 seconds and animate it to its position
            // Actually place it in the position 

            // Create the outer container div
            const playerCard = document.createElement('div');
            playerCard.className = 's6-player-card';
            playerCard.style.width = '100%';
            playerCard.style.height = '100%';


            // Create the inner div elements
            const imageDiv = document.createElement('div');
            imageDiv.className = 's6-player-card-image';

            /*
            const textDiv = document.createElement('div');
            textDiv.className = 's6-player-card-text';
            */

            const numberDiv = document.createElement('div');
            numberDiv.className = (templateConfig.currentStep > 7)? 's6-player-card-number c-home' : 's6-player-card-number c-guest';
            const numberDivValue = document.createElement('div');
            numberDivValue.className = "s6-player-card-number-value";

            const nameDiv = document.createElement('div');
            nameDiv.className = 's6-player-card-name';

            if (currentStepItem.playerPhoto.includes(".svg")) {
                //TODO: Occhio, qui non identifichiamo mai SVG, perche l'url ora è API dinamica. Dovremmo in caso testare la risposta per entrare in questo branch
                //console.log("SVG");
                // Fetch the SVG content from the file
                fetch(currentStepItem.playerPhoto)
                    .then((response) => response.text())
                    .then((svgContent) => {
                        // Create an SVG element and set its content
                        const svgElement = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
                        svgElement.innerHTML = svgContent;
                        svgElement.style.width = '100%';
                        svgElement.style.height = '100%';

                        // Append the SVG element
                        imageDiv.appendChild(svgElement);
                    })
                    .catch((error) => {
                        console.error('Error fetching or appending SVG:', error);
                    });
            } else {
                // console.log("Image");
                // Player image as background
                // playerCard.style.backgroundImage = "url('" + currentStepItem.playerPhoto + "')";
                // playerCard.style.backgroundSize = 'cover';

                // Player image as IMG

                // Create an <img> element for the player's photo
                //const playerPhotoImg = document.createElement('img');
                //playerPhotoImg.src = currentStepItem.playerPhoto; // Set the image source
                //playerPhotoImg.alt = currentStepItem.name; // Set the alt text (optional)
                // Append the <img> element to the playerCard
                // imageDiv.appendChild(playerPhotoImg);
                console.log("Non creo img e aggiungo backgroud", imageDiv);
                imageDiv.style.backgroundImage = 'url(' + currentStepItem.playerPhoto + ')';
                console.log("--- Added backgroud", imageDiv);


            }

            const playerNumberText = document.createTextNode(`${currentStepItem.playerShirtNumber}`);
            const playerNameText = document.createTextNode(`${abbreviateName(currentStepItem.name)}`);
            numberDivValue.appendChild(playerNumberText);
            numberDiv.appendChild(numberDivValue);
            nameDiv.appendChild(playerNameText);

            // Append the inner div elements to the outer container div
            playerCard.appendChild(imageDiv);
            //playerCard.appendChild(textDiv);
            playerCard.appendChild(numberDiv);
            playerCard.appendChild(nameDiv);

            // Append the player div as a child of the container
            const container = document.querySelector('.s6-upcoming');
            container.appendChild(playerCard);

            await animiatePlayerAndMove(currentStepItem.playerPosition);

            const upcomingDivDiv = document.createElement('div'); // Create a div element
            upcomingDivDiv.className = 's6-upcoming'; // Set the class name
            const mainContainer = document.querySelector('.s6-container');
            mainContainer.appendChild(upcomingDivDiv);

            console.log("player");


            break;
    }


    console.log('Step processed');
}




// Function to check and update current step
function checkAndUpdateStep() {
    document.documentElement.style.setProperty('--color_home', '' + templateConfig.colorHome);
    document.documentElement.style.setProperty('--color_guest', '' + templateConfig.colorGuest);

    console.log(">>> localCurrent  : ", localCurrentStep);
    console.log(">>> templateConfig: ", templateConfig.currentStep);

    // Check if templateConfig.currentStep is higher than localCurrentStep
    if (templateConfig.currentStep > localCurrentStep) {
        // Update localCurrentStep
        

        // Call the processStep() function
        processStep();
        localCurrentStep = templateConfig.currentStep;
        // localCurrentStep++;
    }
}


function abbreviateName(name) {
    console.log("Abbreviating", name);

    if (name.length > 15) {
        // Split the name into an array of words
        let words = name.trim().split(/\s+/);
        // Use the first word fully, then abbreviate the rest
        return words.map((word, index) => index === 0 ? word : word[0] + '.').join(' ');
    } else {
        return name;
    }
}



/**
 * QUI INIZIA LO SCRIPT ----------------
 */

// fetchTemplateConfigFromFile();

// Set up an interval to check and update every x seconds
// setInterval(checkAndUpdateStep, 5 * 1000);
setInterval(fetchTemplateConfigFromAPI, 1 * 1000);