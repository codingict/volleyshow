var templateConfig;

// const sampleLogoURL = 'http://localhost:8888/volleyshow/scoreboard/current/assets/img/logo-1.png';
// const samplePlayerPhotoURL = 'http://localhost:8888/volleyshow/scoreboard/current/assets/img/player-sample-2.png';
// const samplePlayerPhotoURL_SVG = 'http://localhost:8888/volleyshow/scoreboard/current/assets/img/player-svg.svg';

function fetchTemplateConfigFromAPI(){
    // Create a new XMLHttpRequest object
    const xhr = new XMLHttpRequest();

    // Configure the GET request
    xhr.open('GET', '/volleyshow/getTemplateConfig?templateName=' + 'end-set', true);

    // Set up an event listener for when the request is complete
    xhr.onload = function () {
    if (xhr.status === 200) {
        // Request was successful, handle the response
        const response = JSON.parse(xhr.responseText);
        templateConfig = response;
        
        performAfterEachTemplateConfigCheck();
        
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
    document.documentElement.style.setProperty('--color_home', '' + templateConfig.colorHome);
    document.documentElement.style.setProperty('--color_guest', '' + templateConfig.colorGuest);

    for (const key in templateConfig) {

        switch (key) {
            case "teamNameHome":
            case "teamNameGuest":
            case "playerNameHome":
            case "playerNameGuest":
            case "playerStatName":
                $("#" + key).html(templateConfig[key])
                break;
           
            case "teamLogoURLHome":
            case "teamLogoURLGuest":
            case "playerPicURLHome":
            case "playerPicURLGuest":
                $("#" + key).css("background-image", "url(" + templateConfig[key] + ")");
                break;

            case "bannerURL":
                if(templateConfig.showBanners)
                    $("#" + key).css("background-image", "url(" + templateConfig[key] + ")").css('border-radius','1vh').css('display', 'block');
                else
                    $("#" + key).css('display', 'none');
                break;

            case "statistics":
                for (const [index, stat] of templateConfig[key].entries()) {
                    $("#statName-"+(index+1)).html(stat.statName);

                    percentageHome = 100 - ((stat.statHome*100) / stat.statMax);
                    $("#statHome-"+(index+1)).html(stat.statHome);
                    $("#statHome-"+(index+1)).css({
                        'background': 'var(--color_home)',
                        'background': 'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0) '+percentageHome+'%, var(--color_home) '+percentageHome+'%, var(--color_home) 100%)'
                    });

                    percentageGuest = (stat.statGuest*100) / stat.statMax;
                    $("#statGuest-"+(index+1)).html(stat.statGuest);
                    $("#statGuest-"+(index+1)).css({
                        'background': 'var(--color_guest)',
                        'background': 'linear-gradient(90deg, var(--color_guest) 0%, var(--color_guest) '+percentageGuest+'%, rgba(0,0,0,0) '+percentageGuest+'%, rgba(0,0,0,0) 100%)'
                    });
                }
                break;

            default:
                break;
        }
    }

    const playerComparisonSelectors = ".es-player-pic-home, .es-player-name-home, .es-player-name-guest, .es-player-pic-guest, .es-player-statistic";
    if(!templateConfig.showPlayerComparison){
        $(playerComparisonSelectors).addClass('hidden');
    }else{
        $(playerComparisonSelectors).removeClass('hidden');
    }
}


/**
 * QUI INIZIA LO SCRIPT ----------------
 */

// fetchTemplateConfigFromFile();

// Set up an interval to check and update every x seconds
// setInterval(checkAndUpdateStep, 5 * 1000);

fetchTemplateConfigFromAPI();
setInterval(fetchTemplateConfigFromAPI, 5 * 1000);