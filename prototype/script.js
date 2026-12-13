// レシピ帳（見本）の動き
// 見た目を確かめるための見本なので、データは保存しない（開き直すと元に戻る）。

// ---- 見本のデータ ----
let nextId = 100;
// 列の色（列ごとに持つ。列を消したり並べかえたりしても変わらない）
const listColors = [
  { key: "yellow", name: "蒸栗色", value: "#ebe1a9" },
  { key: "red", name: "珊瑚色", value: "#f5b1aa" },
  { key: "green", name: "裏葉柳", value: "#c1d8ac" },
  { key: "blue", name: "うすい秘色色", value: "#bcd8e0" },
  { key: "purple", name: "うすい藤色", value: "#cfd0e8" },
  { key: "linen", name: "亜麻色", value: "#d6c6af" },
  { key: "silver", name: "白鼠（色を選ばなかったとき）", value: "#dcdddd" },
];
const DEFAULT_LIST_COLOR = "silver";   // 色を選ばなかったときは白鼠
const colorValue = (key) => (listColors.find((c) => c.key === key) ?? listColors.find((c) => c.key === DEFAULT_LIST_COLOR)).value;

const lists = [
  { id: 1, title: "主食", color: "yellow" },
  { id: 2, title: "主菜", color: "red" },
  { id: 3, title: "副菜", color: "green" },
  { id: 4, title: "汁物", color: "blue" },
];
// 材料は1つずつ「食材・分量・単位」に分ける。分量は「何人分」の人数のときの量
const ing = (name, amount = "", unit = "") => ({ name, amount, unit });
const recipes = [
  { id: 11, listId: 1, name: "親子丼", genre: "和風", servings: 2, time: 20, emoji: "🍚",
    ingredients: [ing("鶏もも肉", "1", "枚"), ing("玉ねぎ", "1/2", "個"), ing("卵", "3", "個"),
      ing("ごはん", "2", "杯"), ing("しょうゆ", "2", "大さじ"), ing("みつば", "", "適量")],
    steps: "1. 玉ねぎを薄切りにする\n2. だしで鶏肉と玉ねぎを煮る\n3. 卵でとじて、ごはんにのせる",
    memo: "卵は2回に分けて入れると、ふんわりする", link: "" },
  { id: 12, listId: 1, name: "ナポリタン", genre: "洋風", servings: 2, time: 15, emoji: "🍝",
    ingredients: [ing("スパゲッティ", "200", "g"), ing("ピーマン", "1", "個"), ing("ウインナー", "4", "本"),
      ing("ケチャップ", "4", "大さじ")],
    steps: "", memo: "", link: "https://example.com/napolitan" },
  { id: 21, listId: 2, name: "肉じゃが", genre: "和風", servings: 4, time: 30, emoji: "🥔",
    ingredients: [ing("じゃがいも", "3", "個"), ing("牛肉", "200", "g"), ing("にんじん", "1", "本"),
      ing("玉ねぎ", "1", "個"), ing("砂糖", "2", "大さじ"), ing("しょうゆ", "3", "大さじ")],
    steps: "1. 野菜を切る\n2. 肉を炒めて、野菜を入れる\n3. 調味料を入れて、20分煮る", memo: "", link: "" },
  { id: 22, listId: 2, name: "麻婆豆腐", genre: "中華", servings: 2, time: 20, emoji: "🍲",
    ingredients: [ing("豆腐", "1", "丁"), ing("ひき肉", "150", "g"), ing("豆板醤", "1", "小さじ")],
    steps: "", memo: "辛さは豆板醤で調整", link: "" },
  { id: 31, listId: 3, name: "ほうれん草のおひたし", genre: "和風", servings: 2, time: 10, emoji: "🥬",
    ingredients: [ing("ほうれん草", "1", "束"), ing("かつお節", "", "適量")], steps: "", memo: "", link: "" },
  { id: 32, listId: 3, name: "ポテトサラダ", genre: "", servings: null, time: null, emoji: "",
    ingredients: [ing("じゃがいも"), ing("きゅうり"), ing("マヨネーズ")], steps: "", memo: "", link: "" },
  { id: 41, listId: 4, name: "わかめスープ", genre: "中華", servings: 2, time: 5, emoji: "🥣",
    ingredients: [ing("乾燥わかめ", "2", "g"), ing("ごま", "1", "小さじ"), ing("鶏がらスープの素", "1", "小さじ"),
      ing("水", "400", "ml")], steps: "", memo: "", link: "" },
];

// 目印の絵文字を選ばなかったときに出す絵文字
const DEFAULT_EMOJI = "🍽️";

// 単位のうち、数の前に書くもの（例：大さじ 2）
const unitsBeforeNumber = ["大さじ", "小さじ", "カップ"];

const genreClass = { "和風": "label-wa", "洋風": "label-yo", "中華": "label-chu" };

// ---- 画面の部品 ----
const board = document.getElementById("board");
const searchInput = document.getElementById("search");
const filterButtons = document.querySelectorAll(".filter");
const dialog = document.getElementById("recipe-dialog");
const form = document.getElementById("recipe-form");
const field = {
  name: document.getElementById("f-name"),
  servings: document.getElementById("f-servings"),
  time: document.getElementById("f-time"),
  steps: document.getElementById("f-steps"),
  memo: document.getElementById("f-memo"),
  link: document.getElementById("f-link"),
};
const linkOpen = document.getElementById("link-open");
const nameError = document.getElementById("name-error");

let selectedGenre = "";      // 絞り込み中のジャンル（"" は絞り込みなし）
let editing = null;          // 詳細画面で開いているレシピ（追加のときは null）
let addingToListId = null;   // 追加するリスト
let dialogEmoji = "";        // 入力画面で選んでいる絵文字
let snapshot = "";           // 開いたときの入力内容（変わったかどうかを調べるため）

// ---- 表示 ----
function matches(recipe) {
  if (selectedGenre && recipe.genre !== selectedGenre) return false;
  const word = searchInput.value.trim();
  if (!word) return true;
  return recipe.name.includes(word) || recipe.ingredients.some((i) => i.name.includes(word));
}

function render() {
  board.replaceChildren();
  for (const list of lists) {
    board.append(renderList(list));
  }
  board.append(renderAddList());
}

function renderList(list) {
  const el = document.createElement("section");
  el.className = "list";
  el.dataset.listId = list.id;
  el.style.background = colorValue(list.color);

  const header = document.createElement("div");
  header.className = "list-header";
  const title = document.createElement("h2");
  title.className = "list-title";
  title.title = "クリックして名前を変える";
  title.textContent = list.title;
  const all = recipes.filter((r) => r.listId === list.id);
  const count = document.createElement("span");
  count.className = "list-count";
  count.textContent = `${all.length}`;
  title.append(count);
  title.addEventListener("click", () => startRenameList(list, title));
  const del = document.createElement("button");
  del.type = "button";
  del.className = "icon-button";
  del.title = "リストを削除";
  del.textContent = "✕";
  del.addEventListener("click", () => deleteList(list));
  // パレットのボタン：押すと色の一覧が出て、選んだ色に変わる
  const paletteWrap = document.createElement("div");
  paletteWrap.className = "palette-wrap";
  const paletteButton = document.createElement("button");
  paletteButton.type = "button";
  paletteButton.className = "palette-button";
  paletteButton.title = "列の色を変える";
  paletteButton.textContent = "🎨";
  paletteButton.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = paletteWrap.querySelector(".palette-pop");
    closePalettes();
    if (!isOpen) paletteWrap.append(renderPalette(list));
  });
  paletteWrap.append(paletteButton);
  const tools = document.createElement("div");
  tools.className = "list-tools";
  tools.append(paletteWrap, del);
  header.append(title, tools);

  const cards = document.createElement("div");
  cards.className = "cards";
  for (const recipe of all.filter(matches)) {
    cards.append(renderCard(recipe));
  }
  setupDrop(el, cards, list);

  const add = document.createElement("button");
  add.type = "button";
  add.className = "add-button";
  add.textContent = "＋ レシピを追加";
  add.addEventListener("click", () => openDialog(null, list.id));

  el.append(header, cards, add);
  return el;
}

// 色の一覧（パレット）
function renderPalette(list) {
  const pop = document.createElement("div");
  pop.className = "palette-pop";
  pop.addEventListener("click", (e) => e.stopPropagation());
  const title = document.createElement("p");
  title.className = "palette-title";
  title.textContent = "列の色をえらぶ";
  const grid = document.createElement("div");
  grid.className = "palette-grid";
  for (const c of listColors) {
    const s = document.createElement("button");
    s.type = "button";
    s.className = "palette-choice";
    s.classList.toggle("selected", c.key === list.color);
    const dot = document.createElement("span");
    dot.className = "palette-dot";
    dot.style.background = c.value;
    const name = document.createElement("span");
    name.textContent = c.name.replace("（色を選ばなかったとき）", "");
    s.append(dot, name);
    s.addEventListener("click", () => {
      list.color = c.key;
      render();
    });
    grid.append(s);
  }
  pop.append(title, grid);
  return pop;
}

function closePalettes() {
  for (const pop of document.querySelectorAll(".palette-pop")) pop.remove();
}
// パレットの外をクリックしたり、Esc キーを押したりしたら閉じる
document.addEventListener("click", closePalettes);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closePalettes();
});

function renderCard(recipe) {
  const card = document.createElement("article");
  card.className = "card";
  card.draggable = true;
  card.dataset.id = recipe.id;

  // 目印の絵文字（選んでいなければ 🍽️）
  const emojiBox = document.createElement("div");
  emojiBox.className = "card-emoji";
  emojiBox.textContent = recipe.emoji || DEFAULT_EMOJI;
  card.append(emojiBox);

  const body = document.createElement("div");
  body.className = "card-body";
  const name = document.createElement("p");
  name.className = "card-name";
  name.textContent = recipe.name;
  const meta = document.createElement("div");
  meta.className = "card-meta";
  if (recipe.genre) {
    const label = document.createElement("span");
    label.className = `label ${genreClass[recipe.genre]}`;
    label.textContent = recipe.genre;
    meta.append(label);
  }
  if (recipe.time) meta.append(textSpan(`⏱ ${recipe.time}分`));
  if (recipe.servings) meta.append(textSpan(`👤 ${recipe.servings}人分`));
  body.append(name, meta);
  card.append(body);

  card.addEventListener("click", () => openView(recipe));
  card.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", String(recipe.id));
    card.classList.add("dragging");
  });
  card.addEventListener("dragend", () => card.classList.remove("dragging"));
  return card;
}

function textSpan(text) {
  const span = document.createElement("span");
  span.textContent = text;
  return span;
}

function renderAddList() {
  const box = document.createElement("div");
  box.className = "add-list-box";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "add-list";
  button.textContent = "＋ リストを追加";
  button.addEventListener("click", () => {
    const input = document.createElement("input");
    input.maxLength = 20;
    input.placeholder = "リストの名前（例：デザート）";
    // 色をえらぶ丸
    let color = DEFAULT_LIST_COLOR;
    const swatches = document.createElement("div");
    swatches.className = "swatches";
    for (const c of listColors) {
      const s = document.createElement("button");
      s.type = "button";
      s.className = "color-dot";
      s.title = c.name;
      s.style.background = c.value;
      s.classList.toggle("selected", c.key === color);
      // 丸を押しても入力欄から外れないようにする
      s.addEventListener("mousedown", (e) => e.preventDefault());
      s.addEventListener("click", () => {
        color = c.key;
        for (const other of swatches.children) other.classList.toggle("selected", other === s);
        box.style.background = c.value;
      });
      swatches.append(s);
    }
    const hint = document.createElement("p");
    hint.className = "sub-note";
    hint.textContent = "色をえらんで、Enter キーで追加";
    box.replaceChildren(input, swatches, hint);
    box.style.background = colorValue(color);
    input.focus();
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      const title = input.value.trim();
      if (save && title) lists.push({ id: nextId++, title, color });
      render();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") finish(true);
      if (e.key === "Escape") finish(false);
    });
    input.addEventListener("blur", () => finish(true));
  });
  box.append(button);
  return box;
}

// ---- リストの名前変更・削除 ----
function startRenameList(list, titleEl) {
  const input = document.createElement("input");
  input.className = "list-title-input";
  input.maxLength = 20;
  input.value = list.title;
  titleEl.replaceWith(input);
  input.focus();
  input.select();
  let done = false;
  const finish = (save) => {
    if (done) return;
    done = true;
    const title = input.value.trim();
    if (save && title) list.title = title;
    render();
  };
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });
  input.addEventListener("blur", () => finish(true));
}

function deleteList(list) {
  const count = recipes.filter((r) => r.listId === list.id).length;
  const message = count > 0
    ? `リスト「${list.title}」を削除しますか？\n中のレシピ ${count} 件もいっしょに消えます。`
    : `リスト「${list.title}」を削除しますか？`;
  if (!confirm(message)) return;
  lists.splice(lists.indexOf(list), 1);
  for (let i = recipes.length - 1; i >= 0; i--) {
    if (recipes[i].listId === list.id) recipes.splice(i, 1);
  }
  render();
}

// ---- ドラッグで移動・並べ替え ----
function setupDrop(listEl, cardsEl, list) {
  listEl.addEventListener("dragover", (e) => {
    e.preventDefault();
    listEl.classList.add("drag-over");
  });
  listEl.addEventListener("dragleave", (e) => {
    if (!listEl.contains(e.relatedTarget)) listEl.classList.remove("drag-over");
  });
  listEl.addEventListener("drop", (e) => {
    e.preventDefault();
    listEl.classList.remove("drag-over");
    const id = Number(e.dataTransfer.getData("text/plain"));
    const moving = recipes.find((r) => r.id === id);
    if (!moving) return;

    // マウスの位置より下にある最初のカードの前に入れる
    const others = [...cardsEl.querySelectorAll(".card")].filter((c) => Number(c.dataset.id) !== id);
    const below = others.find((c) => {
      const box = c.getBoundingClientRect();
      return e.clientY < box.top + box.height / 2;
    });
    recipes.splice(recipes.indexOf(moving), 1);
    moving.listId = list.id;
    if (below) {
      const target = recipes.find((r) => r.id === Number(below.dataset.id));
      recipes.splice(recipes.indexOf(target), 0, moving);
    } else {
      recipes.push(moving);
    }
    render();
  });
}

// ---- 検索・絞り込み ----
searchInput.addEventListener("input", render);
for (const button of filterButtons) {
  button.addEventListener("click", () => {
    const genre = button.dataset.genre;
    selectedGenre = selectedGenre === genre ? "" : genre;
    for (const b of filterButtons) b.classList.toggle("active", b.dataset.genre === selectedGenre);
    render();
  });
}

// ---- 分量の計算 ----
// "3" や "1/2" や "1.5" を数にする。数でなければ null
function parseAmount(text) {
  const t = String(text).trim();
  if (/^\d+(\.\d+)?$/.test(t)) return Number(t);
  const frac = t.match(/^(\d+)\/(\d+)$/);
  if (frac && Number(frac[2]) !== 0) return Number(frac[1]) / Number(frac[2]);
  return null;
}

// 計算した数を読みやすくする（1/4・1/2・3/4 は分数で、ほかは小数第1位まで）
function formatAmount(value) {
  const whole = Math.floor(value + 1e-9);
  const rest = value - whole;
  const fractions = [[0.25, "1/4"], [0.5, "1/2"], [0.75, "3/4"]];
  for (const [num, text] of fractions) {
    if (Math.abs(rest - num) < 0.01) return whole === 0 ? text : `${whole}と${text}`;
  }
  return String(Math.round(value * 10) / 10);
}

function amountText(item, scale) {
  const n = parseAmount(item.amount);
  let amount = item.amount;
  if (n !== null) amount = formatAmount(n * scale);
  if (!amount) return item.unit;             // 例：適量
  if (unitsBeforeNumber.includes(item.unit)) return `${item.unit} ${amount}`;
  return `${amount}${item.unit}`;
}

// ---- 見る画面 ----
const viewDialog = document.getElementById("view-dialog");
let viewing = null;
let viewServings = null;

function openView(recipe) {
  viewing = recipe;
  viewServings = recipe.servings;
  document.getElementById("view-emoji").textContent = recipe.emoji || DEFAULT_EMOJI;
  document.getElementById("view-name").textContent = recipe.name;
  const meta = document.getElementById("view-meta");
  meta.replaceChildren();
  if (recipe.genre) {
    const label = document.createElement("span");
    label.className = `label ${genreClass[recipe.genre]}`;
    label.textContent = recipe.genre;
    meta.append(label);
  }
  if (recipe.time) meta.append(textSpan(`⏱ ${recipe.time}分`));

  showText("view-steps", recipe.steps);
  showText("view-memo", recipe.memo);
  const link = document.getElementById("view-link");
  link.textContent = recipe.link;
  link.href = recipe.link || "#";
  document.getElementById("view-link-section").hidden = !recipe.link;

  renderIngredients();
  viewDialog.showModal();
}

function showText(id, text) {
  document.getElementById(id).textContent = text;
  document.getElementById(`${id}-section`).hidden = !text;
}

function renderIngredients() {
  const control = document.getElementById("servings-control");
  const note = document.getElementById("servings-note");
  const base = viewing.servings;
  control.hidden = !base;
  if (base) {
    document.getElementById("servings-value").textContent = viewServings;
    document.getElementById("servings-minus").disabled = viewServings <= 1;
    document.getElementById("servings-plus").disabled = viewServings >= 99;
    note.textContent = viewServings === base
      ? "＋ − で人数を変えると、分量を計算します"
      : `もとのレシピは ${base} 人分です。色のついた分量は計算したものです`;
  } else {
    note.textContent = "「何人分」を入れると、人数に合わせて分量を計算できます";
  }
  const scale = base ? viewServings / base : 1;
  const body = document.getElementById("view-ingredients");
  body.replaceChildren();
  for (const item of viewing.ingredients) {
    const tr = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = item.name;
    const amount = document.createElement("td");
    amount.textContent = amountText(item, scale);
    if (scale !== 1 && parseAmount(item.amount) !== null) amount.className = "changed";
    tr.append(name, amount);
    body.append(tr);
  }
}

document.getElementById("servings-minus").addEventListener("click", () => {
  viewServings = Math.max(1, viewServings - 1);
  renderIngredients();
});
document.getElementById("servings-plus").addEventListener("click", () => {
  viewServings = Math.min(99, viewServings + 1);
  renderIngredients();
});
document.getElementById("view-close").addEventListener("click", () => viewDialog.close());
// 見る画面は読むだけなので、まわりの灰色の部分をクリックしたら閉じる
// （入力画面は、入力中にうっかり消えないように、閉じない）
viewDialog.addEventListener("click", (e) => {
  if (e.target !== viewDialog) return;
  const box = viewDialog.getBoundingClientRect();
  const inside = e.clientX >= box.left && e.clientX <= box.right
    && e.clientY >= box.top && e.clientY <= box.bottom;
  if (!inside) viewDialog.close();
});
document.getElementById("edit-button").addEventListener("click", () => {
  viewDialog.close();
  openDialog(viewing, viewing.listId);
});

// ---- 入力画面（追加・編集） ----
const ingredientRows = document.getElementById("ingredient-rows");

// 分量の全角の数字・「／」・「．」を半角に変える。「少々」などの文字はそのまま
function toHalfWidthAmount(text) {
  return text
    .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/／/g, "/")
    .replace(/．/g, ".");
}

function addIngredientRow(item = ing("")) {
  const row = document.createElement("div");
  row.className = "ingredient-row";
  const name = document.createElement("input");
  name.placeholder = "例：じゃがいも";
  name.maxLength = 30;
  name.value = item.name;
  name.dataset.part = "name";
  const amount = document.createElement("input");
  amount.placeholder = "3";
  amount.maxLength = 10;
  amount.value = item.amount;
  amount.dataset.part = "amount";
  // 入力が終わって次の欄に移ったら、全角の数字・「／」・「．」を半角にする（6.1）
  amount.addEventListener("change", () => {
    amount.value = toHalfWidthAmount(amount.value);
  });
  const unit = document.createElement("input");
  unit.placeholder = "個";
  unit.maxLength = 10;
  unit.value = item.unit;
  unit.dataset.part = "unit";
  unit.setAttribute("list", "unit-list");
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "icon-button";
  remove.title = "この材料を消す";
  remove.textContent = "✕";
  remove.addEventListener("click", () => row.remove());
  row.append(name, amount, unit, remove);
  ingredientRows.append(row);
  return name;
}
document.getElementById("add-ingredient").addEventListener("click", () => addIngredientRow().focus());

function readIngredients() {
  return [...ingredientRows.children]
    .map((row) => ({
      name: row.querySelector("[data-part=name]").value.trim(),
      amount: row.querySelector("[data-part=amount]").value.trim(),
      unit: row.querySelector("[data-part=unit]").value.trim(),
    }))
    .filter((i) => i.name);
}

function currentValues() {
  const genre = form.querySelector("input[name=genre]:checked")?.value ?? "";
  return JSON.stringify({
    name: field.name.value, genre, servings: field.servings.value, time: field.time.value,
    ingredients: readIngredients(), steps: field.steps.value, memo: field.memo.value,
    link: field.link.value, emoji: dialogEmoji,
  });
}

function openDialog(recipe, listId) {
  editing = recipe;
  addingToListId = listId;
  document.getElementById("dialog-title").textContent = recipe ? "レシピを編集" : "レシピを追加";
  nameError.hidden = true;

  field.name.value = recipe?.name ?? "";
  field.servings.value = recipe?.servings ?? "";
  field.time.value = recipe?.time ?? "";
  field.steps.value = recipe?.steps ?? "";
  field.memo.value = recipe?.memo ?? "";
  field.link.value = recipe?.link ?? "";
  const genre = recipe?.genre ?? "";
  form.querySelector(`input[name=genre][value="${genre}"]`).checked = true;
  ingredientRows.replaceChildren();
  for (const item of recipe?.ingredients ?? []) addIngredientRow(item);
  if (ingredientRows.children.length === 0) {
    addIngredientRow();
    addIngredientRow();
    addIngredientRow();
  }
  setEmoji(recipe?.emoji ?? "");
  updateLink();

  snapshot = currentValues();
  dialog.showModal();
  field.name.focus();
}

// ---- 目印の絵文字 ----
// 選べる絵文字（料理に合いそうなものを、なかまごとに並べる）
const emojiGroups = [
  ["ごはん・パン・めん", "🍚🍙🍛🍜🍝🍞🥐🥪🍕🍔🌮🍣🍱🥟"],
  ["肉・魚・卵", "🍖🍗🥩🥓🐟🐠🍤🦐🦀🦑🥚🍳🍢"],
  ["野菜・きのこ・豆", "🥗🥦🥕🥔🍅🥒🌽🍆🫑🥬🧅🍄🫘🥜"],
  ["汁物・なべ", "🥣🍲🥘🍵"],
  ["おやつ・くだもの", "🍰🍮🍩🍪🍨🍡🍓🍎🍌🍑🍇🍋"],
];
const emojiPicker = document.getElementById("emoji-picker");
const emojiCurrent = document.getElementById("emoji-current");

function buildEmojiPicker() {
  const none = document.createElement("button");
  none.type = "button";
  none.className = "emoji-choice none";
  none.textContent = DEFAULT_EMOJI;
  none.title = "とくに決めない（🍽️ を出す）";
  none.dataset.emoji = "";
  emojiPicker.append(none);
  for (const [title, list] of emojiGroups) {
    const label = document.createElement("p");
    label.className = "emoji-group";
    label.textContent = title;
    emojiPicker.append(label);
    for (const emoji of Array.from(list)) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "emoji-choice";
      button.textContent = emoji;
      button.dataset.emoji = emoji;
      emojiPicker.append(button);
    }
  }
  emojiPicker.addEventListener("click", (e) => {
    const button = e.target.closest(".emoji-choice");
    if (button) setEmoji(button.dataset.emoji);
  });
}

function setEmoji(emoji) {
  dialogEmoji = emoji;
  emojiCurrent.textContent = emoji || DEFAULT_EMOJI;
  for (const b of emojiPicker.querySelectorAll(".emoji-choice")) {
    b.classList.toggle("selected", b.dataset.emoji === emoji);
  }
}
buildEmojiPicker();

function updateLink() {
  const url = field.link.value.trim();
  const ok = /^https?:\/\//.test(url);
  linkOpen.hidden = !ok;
  if (ok) linkOpen.href = url;
}
field.link.addEventListener("input", updateLink);

// 「閉じる」：保存していない変更があれば確かめる
function tryClose() {
  if (currentValues() !== snapshot && !confirm("保存せずに閉じますか？\n入力した内容は消えます。")) {
    return;
  }
  dialog.close();
  if (editing) openView(editing);   // 編集をやめたら、見る画面に戻る
}
document.getElementById("close-button").addEventListener("click", tryClose);
// Esc キーで閉じようとしたときも、同じように確かめる
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  tryClose();
});
// 画面の外をクリックしても閉じない（dialog の標準の動きのまま、何もしない）

form.addEventListener("submit", (e) => {
  const name = field.name.value.trim();
  if (!name) {
    e.preventDefault();
    nameError.hidden = false;
    field.name.focus();
    return;
  }
  const values = {
    name,
    genre: form.querySelector("input[name=genre]:checked").value,
    servings: field.servings.value ? Number(field.servings.value) : null,
    time: field.time.value ? Number(field.time.value) : null,
    ingredients: readIngredients(),
    steps: field.steps.value,
    memo: field.memo.value,
    link: field.link.value.trim(),
    emoji: dialogEmoji,
  };
  let saved = editing;
  if (editing) {
    Object.assign(editing, values);
  } else {
    saved = { id: nextId++, listId: addingToListId, ...values };
    recipes.push(saved);
  }
  render();
  openView(saved);   // 保存したら、直したときも追加したときも、見る画面を開く
});

document.getElementById("delete-button").addEventListener("click", () => {
  if (!confirm(`「${viewing.name}」を削除しますか？`)) return;
  recipes.splice(recipes.indexOf(viewing), 1);
  viewDialog.close();
  render();
});

render();
