const express = require("express");
const bodyParser = require("body-parser");
const supabaseClient = require("@supabase/supabase-js");
const dotenv = require("dotenv");

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + "/public"));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// api
const kevUrl =
  "https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json";

app.get("/", (req, res) => {
  res.sendFile("public/home.html", { root: __dirname });
});

// scores priority by date and known use
function calculatePriority(entry) {
  let score = 0;

  if (entry["knownRansomwareCampaignUse"] == "Known") {
    score = score + 2;
  }

  const today = new Date().toISOString().split("T")[0];
  if (entry["dueDate"] >= today) {
    score = score + 1;
  }
  return score;
}

// get kev
app.get("/kev", async (req, res) => {
  console.log("Attempting to get KEV catalog");

  const response = await fetch(kevUrl);
  const kev = await response.json();

  const vulnerabilities = kev["vulnerabilities"].map((entry) => {
    return {
      cveID: entry["cveID"],
      vendorProject: entry["vendorProject"],
      product: entry["product"],
      vulnerabilityName: entry["vulnerabilityName"],
      dateAdded: entry["dateAdded"],
      dueDate: entry["dueDate"],
      requiredAction: entry["requiredAction"],
      knownRansomwareCampaignUse: entry["knownRansomwareCampaignUse"],
      priority: calculatePriority(entry),
    };
  });

  // priority ranking of vulnerability by the score and date
  vulnerabilities.sort((a, b) => {
    if (b["priority"] != a["priority"]) {
      return b["priority"] - a["priority"];
    }
    return b["dateAdded"].localeCompare(a["dateAdded"]);
  });

  // count of entries per vendor
  const vendorCounts = {};
  vulnerabilities.forEach((entry) => {
    const vendor = entry["vendorProject"];
    if (vendorCounts[vendor]) {
      vendorCounts[vendor] = vendorCounts[vendor] + 1;
    } else {
      vendorCounts[vendor] = 1;
    }
  });

  res.json({
    count: kev["count"],
    dateReleased: kev["dateReleased"],
    vendorCounts: vendorCounts,
    vulnerabilities: vulnerabilities,
  });
});

// get watchlist
app.get("/watchlist", async (req, res) => {
  console.log("Attempting to get the watchlist");

  const { data, error } = await supabase.from("watchlist").select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to get your data",
    });
  } else {
    console.log(`Received Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

// post watchlist
app.post("/watchlist", async (req, res) => {
  console.log("Attempting to add to watchlist");

  const watchItem = req.body.watchItem;

  const { data, error } = await supabase
    .from("watchlist")
    .insert([{ watch_item: watchItem }])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to save your data",
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

// get fixed items
app.get("/fixed", async (req, res) => {
  console.log("Attempting to get the fixed items");

  const { data, error } = await supabase.from("fixed_items").select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to get your data",
    });
  } else {
    console.log(`Received Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

// post fixed
app.post("/fixed", async (req, res) => {
  console.log("Attempting to mark as fixed");

  const cveId = req.body.cveId;

  const { data, error } = await supabase
    .from("fixed_items")
    .insert([{ cve_id: cveId }])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to save your data",
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});
