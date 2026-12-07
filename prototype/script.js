// レシピ帳（見本）の動き
// 見た目を確かめるための見本なので、データは保存しない（開き直すと元に戻る）。

// ---- 見本のデータ ----
let nextId = 100;
const lists = [
  { id: 1, title: "主食" },
  { id: 2, title: "主菜" },
  { id: 3, title: "副菜" },
  { id: 4, title: "汁物" },
];
const recipes = [
  { id: 11, listId: 1, name: "親子丼", genre: "和風", servings: 2, time: 20, emoji: "🍚",
    ingredients: "鶏もも肉 1枚\n玉ねぎ 1/2個\n卵 3個\nごはん 2杯分",
    steps: "1. 玉ねぎを薄切りにする\n2. だしで鶏肉と玉ねぎを煮る\n3. 卵でとじて、ごはんにのせる",
    memo: "卵は2回に分けて入れると、ふんわりする", link: "" },
  { id: 12, listId: 1, name: "ナポリタン", genre: "洋風", servings: 2, time: 15, emoji: "",
    ingredients: "スパゲッティ 200g\nピーマン 1個\nウインナー 4本\nケチャップ 大さじ4",
    steps: "", memo: "", link: "https://example.com/napolitan" },
  { id: 21, listId: 2, name: "肉じゃが", genre: "和風", servings: 4, time: 30, emoji: "🥔",
    ingredients: "じゃがいも 3個\n牛肉 200g\nにんじん 1本\n玉ねぎ 1個",
    steps: "1. 野菜を切る\n2. 肉を炒めて、野菜を入れる\n3. 調味料を入れて、20分煮る", memo: "", link: "" },
  { id: 22, listId: 2, name: "麻婆豆腐", genre: "中華", servings: 2, time: 20, emoji: "",
    ingredients: "豆腐 1丁\nひき肉 150g\n豆板醤 小さじ1", steps: "", memo: "辛さは豆板醤で調整", link: "" },
  { id: 31, listId: 3, name: "ほうれん草のおひたし", genre: "和風", servings: 2, time: 10, emoji: "",
    ingredients: "ほうれん草 1束\nかつお節", steps: "", memo: "", link: "" },
  { id: 32, listId: 3, name: "ポテトサラダ", genre: "", servings: null, time: null, emoji: "",
    ingredients: "じゃがいも\nきゅうり\nマヨネーズ", steps: "", memo: "", link: "" },
  { id: 41, listId: 4, name: "わかめスープ", genre: "中華", servings: 2, time: 5, emoji: "🥣",
    ingredients: "わかめ\nごま\n鶏がらスープの素", steps: "", memo: "", link: "" },
];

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
  ingredients: document.getElementById("f-ingredients"),
  steps: document.getElementById("f-steps"),
  memo: document.getElementById("f-memo"),
  link: document.getElementById("f-link"),
};
const photoInput = document.getElementById("photo-input");
const photoPreview = document.getElementById("photo-preview");
const photoEmpty = document.getElementById("photo-empty");
const photoRemove = document.getElementById("photo-remove");
const linkOpen = document.getElementById("link-open");
const nameError = document.getElementById("name-error");

let selectedGenre = "";      // 絞り込み中のジャンル（"" は絞り込みなし）
let editing = null;          // 詳細画面で開いているレシピ（追加のときは null）
let addingToListId = null;   // 追加するリスト
let dialogPhoto = "";        // 入力画面で選んでいる写真
let snapshot = "";           // 開いたときの入力内容（変わったかどうかを調べるため）

// ---- 表示 ----
function matches(recipe) {
  if (selectedGenre && recipe.genre !== selectedGenre) return false;
  const word = searchInput.value.trim();
  if (!word) return true;
  return recipe.name.includes(word) || recipe.ingredients.includes(word);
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
  header.append(title, del);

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

function renderCard(recipe) {
  const card = document.createElement("article");
  card.className = "card";
  card.draggable = true;
  card.dataset.id = recipe.id;

  if (recipe.photo) {
    const img = document.createElement("img");
    img.className = "card-photo";
    img.src = recipe.photo;
    img.alt = "";
    card.append(img);
  } else if (recipe.emoji) {
    // 見本の写真のかわり
    const box = document.createElement("div");
    box.className = "card-photo sample";
    box.textContent = recipe.emoji;
    card.append(box);
  }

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

  card.addEventListener("click", () => openDialog(recipe, recipe.listId));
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
    box.replaceChildren(input);
    input.focus();
    let done = false;
    const finish = (save) => {
      if (done) return;
      done = true;
      const title = input.value.trim();
      if (save && title) lists.push({ id: nextId++, title });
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

// ---- 入力画面・詳細画面 ----
function currentValues() {
  const genre = form.querySelector("input[name=genre]:checked")?.value ?? "";
  return JSON.stringify({
    name: field.name.value, genre, servings: field.servings.value, time: field.time.value,
    ingredients: field.ingredients.value, steps: field.steps.value, memo: field.memo.value,
    link: field.link.value, photo: dialogPhoto,
  });
}

function openDialog(recipe, listId) {
  editing = recipe;
  addingToListId = listId;
  document.getElementById("dialog-title").textContent = recipe ? "レシピの詳細" : "レシピを追加";
  document.getElementById("delete-button").hidden = !recipe;
  nameError.hidden = true;

  field.name.value = recipe?.name ?? "";
  field.servings.value = recipe?.servings ?? "";
  field.time.value = recipe?.time ?? "";
  field.ingredients.value = recipe?.ingredients ?? "";
  field.steps.value = recipe?.steps ?? "";
  field.memo.value = recipe?.memo ?? "";
  field.link.value = recipe?.link ?? "";
  const genre = recipe?.genre ?? "";
  form.querySelector(`input[name=genre][value="${genre}"]`).checked = true;
  setPhoto(recipe?.photo ?? "");
  updateLink();

  snapshot = currentValues();
  dialog.showModal();
  field.name.focus();
}

function setPhoto(url) {
  dialogPhoto = url;
  photoPreview.hidden = !url;
  photoEmpty.hidden = !!url;
  photoRemove.hidden = !url;
  if (url) photoPreview.src = url;
  else photoPreview.removeAttribute("src");
}

photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  if (file) setPhoto(URL.createObjectURL(file));
  photoInput.value = "";
});
photoRemove.addEventListener("click", () => setPhoto(""));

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
    ingredients: field.ingredients.value,
    steps: field.steps.value,
    memo: field.memo.value,
    link: field.link.value.trim(),
    photo: dialogPhoto,
  };
  if (editing) {
    Object.assign(editing, values);
  } else {
    recipes.push({ id: nextId++, listId: addingToListId, emoji: "", ...values });
  }
  render();
});

document.getElementById("delete-button").addEventListener("click", () => {
  if (!editing) return;
  if (!confirm(`「${editing.name}」を削除しますか？`)) return;
  recipes.splice(recipes.indexOf(editing), 1);
  dialog.close();
  render();
});

render();
