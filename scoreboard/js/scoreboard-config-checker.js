var scoreboardConfig = {};

// Make the API request
async function getConfig() {
    try {
      const response = await fetch('/volleyshow/getconfig');
      if (response.ok) {
        const data = await response.json();
        return data;
      } else {
        throw new Error('API request failed');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      return null;
    }
  }
  
  // Evaluate the response and reload the page if needed
  function evaluateResponse(response) {
    console.log('Checking config | Requested: ', response.settings.defaultTemplate, ' | Current: ', window.currentConfig.settings.defaultTemplate);
    if (response && response.settings.defaultTemplate != window.currentConfig.settings.defaultTemplate) {
      location.reload(); // Reload the page
    }
  }
  
  // Periodically fetch and evaluate the API response
  function startPeriodicCheck(configCheckIntervalDuration) {
    setInterval(async () => {
      const configData = await getConfig();
      scoreboardConfig = configData;
      evaluateResponse(configData);
    }, configCheckIntervalDuration*1000); 
  }
  
  // Start the periodic check when the page loads
  window.addEventListener('load', async () => {
    window.currentConfig = await getConfig();
    startPeriodicCheck(1);
  });
  