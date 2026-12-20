let watchlist = [];
let fixedList = [];
let kevData = {};

async function loadKev() {
  await fetch("/kev")
    .then((response) => response.json())
    .then((responseJson) => {
      console.log(responseJson);
      kevData = responseJson;
    });
}

async function loadWatchlist() {
  await fetch("/watchlist")
    .then((response) => response.json())
    .then((responseJson) => {
      console.log(responseJson);
      watchlist = responseJson;
    });
}

async function loadFixed() {
  await fetch("/fixed")
    .then((response) => response.json())
    .then((responseJson) => {
      console.log(responseJson);
      fixedList = responseJson;
    });
}

function isOnWatchlist(entry) {
  const vendor = entry["vendorProject"].toLowerCase();
  const product = entry["product"].toLowerCase();
  let found = false;

  watchlist.forEach((item) => {
    const word = item["watch_item"].toLowerCase();
    // includes for cases like microsoft where it'd also include microsoft windows
    if (vendor.includes(word) || product.includes(word)) {
      found = true;
    }
  });
  return found;
}

function isFixed(entry) {
  const foundItem = fixedList.find((item) => {
    return item["cve_id"] == entry["cveID"];
  });
  if (foundItem) {
    return true;
  }
  return false;
}

function showCards() {
  document.getElementById("catalogCount").innerHTML = kevData["count"];

  const released = new Date(kevData["dateReleased"]);
  document.getElementById("lastUpdated").innerHTML =
    released.toLocaleDateString();

  // card for progress fixedd clicker
  let total = 0;
  let fixed = 0;

  kevData["vulnerabilities"].forEach((entry) => {
    if (isOnWatchlist(entry)) {
      total = total + 1;
      if (isFixed(entry)) {
        fixed = fixed + 1;
      }
    }
  });
  document.getElementById("progress").innerHTML =
    `${fixed} of ${total} fixed so far`;
}

function showWatchlist() {
  const watchlistItems = document.getElementById("watchlistItems");
  watchlistItems.innerHTML = "";

  watchlist.forEach((item) => {
    const watchItem = document.createElement("span");
    watchItem.setAttribute("class", "watch-item");
    watchItem.innerHTML = item["watch_item"];
    watchlistItems.appendChild(watchItem);
  });
}

function showList() {
  const priorityArea = document.getElementById("priorityArea");
  priorityArea.innerHTML = "";

  //   for the first time before the user marks any of their vendors
  if (watchlist.length == 0) {
    priorityArea.innerHTML =
      "<p>To see your list, be sure to add a vendor or product.</p>";
    return;
  }

  const table = document.createElement("table");
  table.setAttribute("id", "priorityTable");

  const tableRow = document.createElement("tr");

  const tableHeadingNumber = document.createElement("th");
  tableHeadingNumber.innerHTML = "#";

  const tableHeadingVulnerability = document.createElement("th");
  tableHeadingVulnerability.innerHTML = "Vulnerability";

  const tableHeadingStatus = document.createElement("th");
  tableHeadingStatus.innerHTML = "Status";

  tableRow.appendChild(tableHeadingNumber);
  tableRow.appendChild(tableHeadingVulnerability);
  tableRow.appendChild(tableHeadingStatus);
  table.appendChild(tableRow);

  //   limit the amuont shown by the first 5 or so, TBD

  let shown = 0;
  kevData["vulnerabilities"].forEach((entry) => {
    if (shown < 5 && isOnWatchlist(entry) && !isFixed(entry)) {
      shown = shown + 1;

      const entryRow = document.createElement("tr");
      const numberCell = document.createElement("td");
      const vulnerabilityCell = document.createElement("td");
      const statusCell = document.createElement("td");

      numberCell.innerHTML = shown;
      vulnerabilityCell.innerHTML = `<strong>${entry["vulnerabilityName"]}</strong><br />
      ${entry["cveID"]} - ${entry["vendorProject"]} ${entry["product"]}<br />
      Due: ${entry["dueDate"]} | Ransomeware: ${entry["knownRansomwareCampaignUse"]}<br />
      Action: ${entry["requiredAction"]}`;

      const fixedButton = document.createElement("button");
      fixedButton.setAttribute("class", "fixed-button");
      fixedButton.innerHTML = "Mark as Fixed";
      fixedButton.onclick = function () {
        markFixed(entry["cveID"]);
      };
      statusCell.appendChild(fixedButton);

      entryRow.appendChild(numberCell);
      entryRow.appendChild(vulnerabilityCell);
      entryRow.appendChild(statusCell);
      table.appendChild(entryRow);
    }
  });
  priorityArea.appendChild(table);
}

// including a chart just for an overall synopsis of vendors and each of their vulnerabilities, it isn't interactive with filters
function drawChart() {
  const counts = kevData["vendorCounts"];

  // the top 5 most vendors in the catalog
  //   sort with array
  const vendors = Object.keys(counts);
  vendors.sort((a, b) => counts[b] - counts[a]);
  const topVendors = vendors.slice(0, 5);

  const numbers = [];
  topVendors.forEach((vendor) => {
    numbers.push(counts[vendor]);
  });

  const ctx = document.getElementById("vendorChart");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels: topVendors,
      datasets: [
        {
          label: "Vulnerabilities in the catalog overall",
          data: numbers,
          borderWidth: 1,
        },
      ],
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,
    },
  });
}

async function markFixed(cveId) {
  await fetch("/fixed", {
    method: "POST",
    body: JSON.stringify({
      cveId: cveId,
    }),
    headers: {
      "content-type": "application/json",
    },
  }).then((response) => response.json());

  await loadFixed();
  showCards();
  showList();
}

async function addItem() {
  const watchInput = document.getElementById("watchInput");

  await fetch("/watchlist", {
    method: "POST",
    body: JSON.stringify({
      watchItem: watchInput.value.trim(),
    }),
    headers: {
      "content-type": "application/json",
    },
  }).then((response) => response.json());

  watchInput.value = "";

  await loadWatchlist();
  showWatchlist();
  showCards();
  showList();
}

async function loadPage() {
  await loadWatchlist();
  await loadFixed();
  await loadKev();

  showWatchlist();
  showCards();
  showList();
  drawChart();
}

window.onload = function () {
  loadPage();
  loadAudioCommands();
};
