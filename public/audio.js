function ListenOn() {
  annyang.start();
}

function loadAudioCommands() {
  const commands = {
    "navigate to *page": (page) => {
      navigateToPage(page);
    },
  };
  annyang.addCommands(commands);
}

function navigateToPage(page) {
  const pageName = page.toLowerCase().trim();

  if (pageName == "home") {
    window.location.href = "home.html";
  } else if (pageName == "priority" || pageName == "priority list") {
    window.location.href = "priority.html";
  } else if (pageName == "about") {
    window.location.href = "about.html";
  }
}

function ListenOff() {
  annyang.abort();
}
