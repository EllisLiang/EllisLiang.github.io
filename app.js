const { keywords, accounts, prices, spotlights, downloads } = window.researchData;
const keywordInput = document.querySelector("#keyword");
const keywordChart = document.querySelector("#keyword-chart");

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, href) {
  const anchor = element("a", text);
  anchor.href = href;
  return anchor;
}

function external(text, href) {
  const anchor = link(text, href);
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  return anchor;
}

function renderKeyword() {
  const selected = keywordInput.value;
  const scale = element("div", undefined, "chart-scale");
  scale.setAttribute("aria-hidden", "true");
  for (const value of [0, 5, 10, 15, 20]) scale.append(element("span", value));
  const rows = keywords[selected].map(({ platform, local, total, businesses, url }) => {
    const row = element("div", undefined, "chart-row");
    const title = element("div", undefined, "metric-line");
    const result = element("strong", local);
    result.append(element("small", " / " + total));
    title.append(element("span", platform), result);
    const track = element("div", undefined, "track");
    const bar = element("span", undefined, platform === "抖音" ? "bar douyin" : "bar xhs");
    bar.style.setProperty("--size", (local * 5) + "%");
    track.setAttribute("aria-hidden", "true");
    track.append(bar);
    const metadata = element("p", "可归并商家线索 " + businesses + " 组 · ", "fine");
    metadata.append(external("打开搜索页 ↗", url));
    row.append(title, track, metadata);
    return row;
  });
  keywordChart.replaceChildren(element("h3", selected), scale, ...rows);
}

for (const term of Object.keys(keywords)) {
  if (term !== keywordInput.value) keywordInput.append(element("option", term));
}
keywordInput.addEventListener("change", renderKeyword);
renderKeyword();

const table = element("table");
const head = table.createTHead().insertRow();
for (const title of ["关键词", "抖音", "小红书"]) {
  const th = element("th", title);
  th.scope = "col";
  head.append(th);
}
const body = table.createTBody();
for (const [term, results] of Object.entries(keywords)) {
  const row = body.insertRow();
  row.append(element("td", term));
  for (const result of results) row.append(element("td", result.local + " / " + result.total));
}
document.querySelector("#keyword-table").append(table);

function renderAccounts(platform) {
  const selection = accounts.filter(account => platform === "全部" || platform === account.platform);
  const cards = selection.map(account => {
    const card = element("article", undefined, "account");
    const platformClass = account.platform === "抖音" ? "pill" : "pill xiaohongshu";
    const stats = element("dl", undefined, "account-stats");
    for (const [label, value] of [["点赞中位数", account.median], ["点赞均值", account.mean]]) {
      const pair = element("div");
      pair.append(element("dd", String(Number(value))), element("dt", label));
      stats.append(pair);
    }
    const note = account.area + " · " + account.coverage + " / " + account.samples + " 条有点赞数";
    card.append(element("span", account.platform, platformClass), element("h4", account.label), stats, element("p", note, "account-note"));
    if (account.url) card.append(external("查看账号 ↗", account.url));
    return card;
  });
  document.querySelector("#accounts").replaceChildren(...cards);
}

const buttons = document.querySelectorAll("#platform-filter button");
for (const button of buttons) {
  button.addEventListener("click", () => {
    for (const control of buttons) control.setAttribute("aria-pressed", String(button === control));
    renderAccounts(button.dataset.platform);
  });
}
renderAccounts("全部");

for (const item of spotlights) {
  const card = element("article");
  const preview = external(undefined, item.url);
  preview.className = "shot-link";
  const image = element("img");
  image.loading = "lazy";
  image.width = 660;
  image.height = 253;
  image.src = item.photo;
  image.alt = item.platform === "抖音" ? "抖音夫妻店日常作品画面" : "小红书门店护理流程笔记画面";
  preview.append(image);
  const content = element("div", undefined, "spotlight-copy");
  const metrics = [item.platform, item.date, Number(item.likes).toLocaleString("zh-CN") + " 赞", item.comments + " 评论"];
  content.append(element("h3", item.title), element("p", metrics.join(" · ")), element("p", item.description), external("查看原作品 ↗", item.url));
  card.append(preview, content);
  document.querySelector("#spotlights").append(card);
}

function amount(values) {
  if (values.length === 0) return "";
  return values.length === 1 ? String(values[0]) : values[0] + "–" + values.at(-1);
}

for (const price of prices) {
  const card = element("article", undefined, "price");
  const main = price.group.length ? price.group : price.listed;
  const condition = price.conditional.length ? "条件价 " + amount(price.conditional) + " 元" : "";
  const other = price.group.length && price.listed.length ? "另有文案价 " + amount(price.listed) + " 元" : "";
  card.append(element("h3", price.shop), element("strong", amount(main) + " 元"));
  card.append(element("p", price.detail), element("p", [price.group.length ? "团购文案" : "报价文案", condition, other].filter(Boolean).join(" · ")));
  document.querySelector("#prices").append(card);
}

for (const item of downloads) {
  const anchor = link(item.label, item.file);
  anchor.download = item.label + ".csv";
  anchor.append(element("span", "CSV ↓"));
  document.querySelector("#downloads").append(anchor);
}
