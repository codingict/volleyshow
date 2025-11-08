var templateConfig;
var isFirstUpdate = true;

function fetchTemplateConfigFromAPI(){
    // Create a new XMLHttpRequest object
    const xhr = new XMLHttpRequest();

    // Configure the GET request
    xhr.open('GET', '/volleyshow/getTemplateConfig?templateName=' + 'splash-screen', true);

    // Set up an event listener for when the request is complete
    xhr.onload = function () {
    if (xhr.status === 200) {
        // Request was successful, handle the response
        const response = JSON.parse(xhr.responseText);

        // Valorize templateConfig if undefined
        if(templateConfig === undefined){
            templateConfig = response;
        }
        
        // Perform the content refresh only if something changed in the template config or anyway if it's first update
        if ((templateConfig.seed && response.seed && (templateConfig.seed != response.seed)) || (isFirstUpdate)){
            console.log('Updating')
            isFirstUpdate = false;
            templateConfig = response;
            performAfterEachTemplateConfigCheck();
        }else{
            console.log('Not updating')
        }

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


function performAfterEachTemplateConfigCheck(){

    if(templateConfig){
        if(templateConfig.showYoutube && templateConfig.youtubeUrl){
            cleanContainerById('container-banner');
            loadVideo(templateConfig.youtubeUrl);
        }else{cleanContainerById('container-video');}

        if (templateConfig.showBanner && templateConfig.bannerUrl){
            cleanContainerById('container-video');
            loadBanner(templateConfig.bannerUrl);
        }else{cleanContainerById('container-banner');}
    }

}

function cleanContainerById(containerId){
    // Select the element with the id `container-banner`
    var containerBanner = document.getElementById(containerId);

    // Remove all child elements of `container-banner`
    while (containerBanner.firstChild) {
        containerBanner.removeChild(containerBanner.firstChild);
    }
}

function loadVideo(videoUrl) {
    // Extract the video ID using a regular expression that covers both standard and shortened YouTube URLs
    const videoIdMatch = videoUrl.match(/(?:youtu\.be\/|(?:youtube\.com\/(?:v\/|u\/\w\/|embed\/|watch\?v=)))([^#\&\?]*).*/);
    
    // Check if the URL is valid and the ID is extracted
    if (videoIdMatch && videoIdMatch[1].length == 11) {
        const videoId = videoIdMatch[1];
        
        // Create the iframe element with autoplay, mute, and loop parameters
        const iframe = document.createElement('iframe');
        iframe.setAttribute('src', `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}`);
        iframe.setAttribute('width', '90%'); // Example width, can be adjusted
        iframe.setAttribute('height', '90%'); // Example height, can be adjusted
        iframe.setAttribute('frameborder', '0');
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
        iframe.setAttribute('allowfullscreen', '');

        // Select the container div and insert the iframe into it
        const container = document.getElementById('container-video');
        
        // Clear any existing content
        container.innerHTML = '';
        
        // Append the iframe to the container
        container.appendChild(iframe);
    } else {
        console.error('Invalid YouTube URL');
    }
}

function loadBanner(bannerUrl) {
    // Create a new img element
    var img = document.createElement('img');
    img.src = bannerUrl;
    img.classList.add('banner-image'); 

    var containerBanner = document.getElementById('container-banner');

    // Clear the existing content 
    while (containerBanner.firstChild) {
        containerBanner.removeChild(containerBanner.firstChild);
    }

    containerBanner.appendChild(img);
}

/**
 * QUI INIZIA LO SCRIPT ----------------
 */

// fetchTemplateConfigFromFile();

// Set up an interval to check and update every x seconds
// setInterval(checkAndUpdateStep, 5 * 1000);

fetchTemplateConfigFromAPI();
setInterval(fetchTemplateConfigFromAPI, 3 * 1000);