// The post editor in the admin area. Bundled into assets/js/admin.js.
import { Editor } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";

const form = document.querySelector("#editor");
if (form) start();

function start() {
  const $ = (id) => document.getElementById(id);
  const fields = form.elements;
  let status = form.dataset.status;
  let dirty = false;
  let busy = false;

  // ---- Messages ----
  const say = (text) => { $("state").textContent = text; };
  const problem = (text = "") => {
    $("problem").textContent = text;
    $("problem").hidden = !text;
  };
  const changed = () => {
    dirty = true;
    say("Not saved yet");
  };
  addEventListener("beforeunload", (event) => { if (dirty) event.preventDefault(); });

  async function send(data) {
    let answer;
    try {
      const response = await fetch("/admin/", { method: "POST", body: data, headers: { "X-Requested-With": "editor" } });
      answer = await response.json();
      answer.ok = response.ok;
    } catch {
      answer = { ok: false, error: "The website could not be reached, so nothing was saved. Check your internet connection and try again." };
    }
    return answer;
  }

  // ---- Pictures ----
  async function upload(file) {
    problem();
    say("Uploading picture…");
    const data = new FormData();
    data.set("action", "image");
    data.set("image", file);
    const answer = await send(data);
    if (!answer.ok) problem(answer.error);
    say(dirty ? "Not saved yet" : "");
    return answer.ok ? answer.src : null;
  }
  const pictures = (list) => [...(list ?? [])].filter((file) => file.type.startsWith("image/"));
  async function insert(files) {
    for (const file of files) {
      const src = await upload(file);
      if (!src) return;
      editor.chain().focus().setImage({ src, alt: "" }).run();
      showAlt();
      $("alt").focus();
    }
  }
  let picked;
  const pick = (then) => {
    picked = then;
    $("file").value = "";
    $("file").click();
  };
  $("file").addEventListener("change", () => picked?.(pictures($("file").files)));

  // ---- The text ----
  // Only pictures uploaded here are kept. Pasted ones from other websites would break later.
  const Picture = Image.extend({ parseHTML: () => [{ tag: 'img[src^="/media/"]' }] });
  const editor = new Editor({
    element: $("body"),
    content: $("content").innerHTML,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, defaultProtocol: "https", HTMLAttributes: { target: null, rel: null } } }),
      Picture,
    ],
    editorProps: {
      attributes: { role: "textbox", "aria-multiline": "true", "aria-label": "Text of the post" },
      handlePaste: (_, event) => {
        const files = pictures(event.clipboardData?.files);
        if (!files.length || event.clipboardData.getData("text/html").replace(/<[^>]+>/g, "").trim()) return false;
        insert(files);
        return true;
      },
      handleDrop: (_, event) => {
        const files = pictures(event.dataTransfer?.files);
        if (!files.length) return false;
        event.preventDefault();
        insert(files);
        return true;
      },
    },
    onUpdate: changed,
    onTransaction: () => refresh(),
  });

  const actions = {
    h2: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
    h3: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
    bold: () => editor.chain().focus().toggleBold().run(),
    italic: () => editor.chain().focus().toggleItalic().run(),
    bullets: () => editor.chain().focus().toggleBulletList().run(),
    numbers: () => editor.chain().focus().toggleOrderedList().run(),
    quote: () => editor.chain().focus().toggleBlockquote().run(),
    undo: () => editor.chain().focus().undo().run(),
    redo: () => editor.chain().focus().redo().run(),
    image: () => pick(insert),
    link: () => {
      $("link-form").hidden = false;
      $("link").value = editor.getAttributes("link").href ?? "";
      $("link-remove").hidden = !editor.isActive("link");
      $("link").focus();
    },
  };
  const active = { h2: ["heading", { level: 2 }], h3: ["heading", { level: 3 }], bold: ["bold"], italic: ["italic"], bullets: ["bulletList"], numbers: ["orderedList"], quote: ["blockquote"], link: ["link"] };
  const buttons = [...document.querySelectorAll("[data-do]")];
  for (const button of buttons) {
    button.addEventListener("mousedown", (event) => event.preventDefault()); // the cursor stays in the text
    button.addEventListener("click", () => actions[button.dataset.do]());
  }
  function refresh() {
    if (!buttons.length) return;
    for (const button of buttons) {
      const name = button.dataset.do;
      if (active[name]) button.setAttribute("aria-pressed", editor.isActive(...active[name]));
    }
    showAlt();
  }

  // ---- Links ----
  const closeLink = () => {
    $("link-form").hidden = true;
    editor.commands.focus();
  };
  function saveLink() {
    let href = $("link").value.trim();
    if (!href) return closeLink();
    if (/^[^\s@/]+@[^\s@/]+\.\w+$/.test(href)) href = `mailto:${href}`;
    else if (!/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) href = `https://${href}`;
    const chain = editor.chain().focus().extendMarkRange("link");
    // With nothing selected, the address itself becomes the text.
    if (editor.state.selection.empty && !editor.isActive("link")) chain.insertContent({ type: "text", text: href.replace(/^(https?:\/\/|mailto:|tel:)/, ""), marks: [{ type: "link", attrs: { href } }] }).run();
    else chain.setLink({ href }).run();
    closeLink();
  }
  $("link-save").addEventListener("click", saveLink);
  $("link-cancel").addEventListener("click", closeLink);
  $("link-remove").addEventListener("click", () => {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    closeLink();
  });
  $("link").addEventListener("keydown", (event) => {
    if (event.key === "Enter") { event.preventDefault(); saveLink(); }
    if (event.key === "Escape") closeLink();
  });

  // ---- Descriptions of pictures in the text ----
  function showAlt() {
    const on = editor.isActive("image");
    if ($("alt-form").hidden === !on && document.activeElement === $("alt")) return;
    $("alt-form").hidden = !on;
    if (on) $("alt").value = editor.getAttributes("image").alt ?? "";
  }
  $("alt").addEventListener("input", () => editor.commands.updateAttributes("image", { alt: $("alt").value }));
  const closeAlt = () => {
    editor.chain().setTextSelection(editor.state.selection.to).focus().run();
    $("alt-form").hidden = true;
  };
  $("alt-save").addEventListener("click", closeAlt);
  $("alt-remove").addEventListener("click", () => editor.chain().focus().deleteSelection().run());

  // ---- Cover ----
  function showCover() {
    const src = fields.cover.value;
    $("cover-view").replaceChildren(...(src ? [Object.assign(document.createElement("img"), { src, alt: "" })] : []));
    $("cover-pick").textContent = src ? "Change picture" : "Choose picture";
    $("cover-clear").hidden = !src;
  }
  $("cover-pick").addEventListener("click", () => pick(async ([file]) => {
    const src = file && await upload(file);
    if (!src) return;
    fields.cover.value = src;
    showCover();
    changed();
  }));
  $("cover-clear").addEventListener("click", () => {
    fields.cover.value = "";
    showCover();
    changed();
  });

  // ---- Title and address ----
  const slug = (text) => text.normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
  const grow = () => {
    fields.title.style.height = "auto";
    fields.title.style.height = `${fields.title.scrollHeight}px`;
  };
  // An address follows the title until the post is published or somebody types one.
  let follows = status !== "published" && (!fields.slug.value || fields.slug.value === slug(fields.title.value) || /^draft(-\d+)?$/.test(fields.slug.value));
  function showAddress() {
    if (follows) fields.slug.value = slug(fields.title.value);
    $("address").textContent = `${form.dataset.site.replace("https://", "")}/${fields.type.value}/${slug(fields.slug.value) || "…"}/`;
  }
  // Projects have their own details, and no writer.
  function showDetails() {
    const project = fields.type.value === "portfolio";
    $("project").hidden = !project;
    $("written-by").hidden = project;
    const length = fields.meta_desc.value.trim().length;
    $("meta-count").textContent = length ? `Now ${length}.` : "";
  }
  fields.title.addEventListener("input", grow);
  fields.title.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    editor.commands.focus("start");
  });
  fields.slug.addEventListener("input", () => { follows = false; });
  form.addEventListener("input", (event) => {
    if (["link", "alt", "file"].includes(event.target.id) || !event.target.name) return;
    showAddress();
    showDetails();
    changed();
  });
  form.addEventListener("submit", (event) => event.preventDefault());
  addEventListener("resize", grow);
  document.fonts?.ready.then(grow);

  // ---- Saving ----
  function showStatus() {
    const live = status === "published";
    $("primary").textContent = live ? "Update" : "Publish";
    $("secondary").textContent = live ? "Unpublish" : "Save draft";
    $("view").hidden = !live;
    $("preview").hidden = live || !fields.id.value;
    $("preview").href = `/admin/?page=preview&id=${fields.id.value}`;
  }
  async function save(next) {
    if (busy) return;
    busy = true;
    $("primary").disabled = $("secondary").disabled = true;
    problem();
    say("Saving…");
    if (next === "published" && !fields.published_on.value) {
      const now = new Date();
      fields.published_on.value = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
    }
    const data = new FormData(form);
    data.set("action", "save");
    data.set("status", next);
    data.set("body", editor.isEmpty ? "" : editor.getHTML());
    dirty = false; // typing while the request runs sets it again
    const answer = await send(data);
    busy = false;
    $("primary").disabled = $("secondary").disabled = false;
    if (answer.version) fields.version.value = answer.version;
    if (!answer.ok) {
      dirty = true;
      say("Not saved yet");
      problem(answer.error);
      if (answer.field === "title") fields.title.focus();
      if (answer.field === "body") editor.commands.focus();
      if (answer.field === "project_link") fields.project_link.focus();
      return;
    }
    const was = status;
    status = answer.status;
    if (status === "published") follows = false;
    fields.id.value = answer.id;
    fields.slug.value = answer.slug;
    $("view").href = answer.path;
    history.replaceState(null, "", `/admin/?page=edit&id=${answer.id}`);
    showStatus();
    showAddress();
    if (!dirty) say(status === "published" ? (was === "published" ? "Updated on the website" : "Published. It is on the website now") : was === "published" ? "Taken off the website and kept as a draft" : "Draft saved");
  }
  $("primary").addEventListener("click", () => save("published"));
  $("secondary").addEventListener("click", () => save("draft"));

  if (status === "published") $("view").href = `/${fields.type.value}/${fields.slug.value}/`;
  showStatus();
  showAddress();
  showDetails();
  showCover();
  grow();
  if (!fields.id.value) fields.title.focus();
}
