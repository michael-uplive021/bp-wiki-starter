const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "main.js"), "utf8");
const notices = [];
const helpers = {};

class Modal {
  constructor(app) {
    this.app = app;
    this.contentEl = {
      addClass() {},
      addEventListener() {},
      createDiv() { return this; },
      createSpan() { return this; },
      empty() {},
      createEl() { return this; }
    };
  }
  get modalEl() { return this.contentEl; }
  setTitle() {}
  open() { this.onOpen(); }
  close() {}
}

class Plugin {
  addCommand(command) {
    this.commands = this.commands || [];
    this.commands.push(command);
  }
  addRibbonIcon() {}
  addSettingTab() {}
}

class Setting {
  addButton(callback) {
    callback({
      setButtonText() { return this; },
      setCta() { return this; },
      onClick() { return this; }
    });
    return this;
  }
  setName() { return this; }
  setDesc() { return this; }
}

const moduleForPlugin = { exports: {} };
vm.runInNewContext(source + "\nObject.assign(helpers,{StartModal,createProject,prepareContext,language,destination});", {
  helpers,
  require(name) {
    assert.equal(name, "obsidian");
    return {
      Modal,
      FuzzySuggestModal: class {},
      getLanguage: () => "en",
      Notice: class { constructor(message) { notices.push(message); } },
      Plugin,
      PluginSettingTab: class {},
      Setting,
      normalizePath: (value) => value.replace(/\/+/g, "/")
    };
  },
  module: moduleForPlugin,
  console
});
const ADEPlugin = moduleForPlugin.exports;

function createApp(initial = {}) {
  const entries = new Map(Object.entries(initial).map(([name, content]) => [
    name,
    { name: name.split("/").at(-1), path: name, content }
  ]));
  const writes = [];
  let opened = null;
  const vault = {
    getAbstractFileByPath: (name) => entries.get(name),
    getRoot: () => ({
      children: [...entries.values()].filter((item) => !item.path.includes("/"))
    }),
    getMarkdownFiles: () => [...entries.values()].filter((item) => item.path.endsWith(".md")),
    async createFolder(name) {
      if (entries.has(name)) throw new Error("Folder exists");
      entries.set(name, { name: name.split("/").at(-1), path: name, children: [] });
      writes.push(name);
    },
    async create(name, content) {
      if (entries.has(name)) throw new Error("File exists");
      const file = { name: name.split("/").at(-1), path: name, content };
      entries.set(name, file);
      writes.push(name);
      return file;
    }
  };
  return {
    app: {
      vault,
      fileManager: {
        getNewFileParent: () => ({path:"/"}),
        generateMarkdownLink: file => "[[" + file.path.slice(0,-3) + "]]"
      },
      workspace: {
        getLeaf: () => ({
          async openFile(file) { opened = file; }
        })
      }
    },
    entries,
    writes,
    get opened() { return opened; }
  };
}

test("fresh install creates only the ADE folder and 14 local notes", async () => {
  const fixture = createApp({ "Existing.md": "keep me" });
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();

  const notes = [...fixture.entries.values()].filter((item) =>
    item.path.startsWith("Personal ADE/") && item.path.endsWith(".md")
  );
  assert.equal(notes.length, 14);
  assert.equal(fixture.entries.get("Existing.md").content, "keep me");
  assert.ok(fixture.writes.every((name) => name === "Personal ADE" || name.startsWith("Personal ADE/")));
  assert.equal(fixture.opened, null);
  assert.ok(notes.some((item) => item.path.endsWith("Existing-Vault-Migration.md")));
  assert.ok(notes.some((item) => item.path.endsWith("IO-and-Lineage.md")));
});

test("repeat install does not change existing workspace content", async () => {
  const fixture = createApp();
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();
  const count = fixture.writes.length;
  fixture.entries.get("Personal ADE/README.md").content = "my edits";
  await plugin.installWorkspace();
  assert.equal(fixture.writes.length, count);
  assert.equal(fixture.entries.get("Personal ADE/README.md").content, "my edits");
  assert.match(notices.at(-1), /already exists/);
});

test("existing destination blocks setup without any write", async () => {
  const fixture = createApp({ "Personal ADE": null });
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();
  assert.equal(fixture.writes.length, 0);
});

test("inventory is read-only", () => {
  const fixture = createApp({ "Notes.md": "private", "Archive": null });
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  plugin.inspectVault();
  assert.equal(fixture.writes.length, 0);
  assert.equal(fixture.entries.get("Notes.md").content, "private");
});

test("opening the create command does not write before confirmation", async () => {
  const fixture = createApp();
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.onload();
  plugin.commands.find((command) => command.id === "create-ade-workspace").callback();
  assert.equal(fixture.writes.length, 0);
});

test("marketplace identity is retained and generated material has no known private names", async () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, "manifest.json"), "utf8"));
  assert.equal(manifest.id, "bp-wiki-starter");
  assert.equal(manifest.version, "2.1.0");
  const fixture = createApp();
  const plugin = new ADEPlugin();
  plugin.app = fixture.app;
  await plugin.installWorkspace();
  const content = [...fixture.entries.values()]
    .filter((item) => item.path.endsWith(".md"))
    .map((item) => item.content)
    .join("\n");
  assert.doesNotMatch(content, /Creek|马晓川|transsion|jie\.huang3|\/Users\//i);
});

const { destination, createProject, prepareContext, language } = helpers;
const en = language(false);
function projectFixture() {
  const fixture = createApp({
    "Notes/Review.md": "---\nprivate: omit\n---\n18 registered. Four attended.",
    "Other.md": "unrelated"
  });
  const {app, entries} = fixture;
  const reads = [];
  app.vault.cachedRead = async file => {
    reads.push(file.path);
    return file.content;
  };
  const file = entries.get("Notes/Review.md");
  file.basename = "Review";
  const draft = {question:"Repeat the event?", refs:[{file, path:file.path}], material:"", judgment:"Maybe"};
  return { ...fixture, draft, reads };
}

test("welcome and example make no changes, and start does not scan note bodies", async () => {
  const {app, writes, reads} = projectFixture();
  const plugin = new ADEPlugin();
  plugin.app = app;
  await plugin.onload();
  plugin.commands.find(c => c.id === "start-project").callback();
  const modal = new helpers.StartModal(plugin);
  modal.example();
  assert.deepEqual(writes, []);
  assert.deepEqual(reads, []);
});

test("project creation links notes without reading their bodies or writing templates", async () => {
  const {app, draft, writes, reads, entries} = projectFixture();
  const file = await createProject(app,draft,destination(app,draft.question),en);
  assert.deepEqual(writes, ["Repeat the event.md"]);
  assert.deepEqual(reads, []);
  assert.match(file.content, /\[\[Notes\/Review\]\]/);
  assert.doesNotMatch(file.content, /18 registered/);
  assert.match(entries.get("Notes/Review.md").content, /18 registered/);
});

test("destination is a single filename and collisions never overwrite notes", async () => {
  const {app, draft, entries} = projectFixture();
  draft.question = "../../Other";
  assert.equal(destination(app,draft.question), "Other (2).md");
  assert.equal(destination(app,"CON"),"Project CON.md");
  const target = destination(app,draft.question);
  await createProject(app,draft,target,en);
  await assert.rejects(createProject(app,draft,target,en),/Destination changed/);
  assert.equal(entries.get("Other.md").content,"unrelated");
  assert.equal(destination(app,draft.question),"Other (3).md");
});

test("pasted source stays intact in an inert fence inside an existing workspace", async () => {
  const {app, draft} = projectFixture();
  await app.vault.createFolder("Personal ADE/02_Projects");
  draft.refs = [];
  draft.material = "a\n\x60\x60\x60\n![[embed]]\n# test";
  const file = await createProject(app,draft,destination(app,draft.question), language(true));
  assert.equal(file.path,"Personal ADE/02_Projects/Repeat the event.md");
  assert.ok(file.content.includes("\x60\x60\x60\x60\n" + draft.material + "\n\x60\x60\x60\x60"));
  assert.match(file.content, /结果与复盘/);
});

test("changed sources, blank questions and missing materials cannot silently create a project", async () => {
  const {app, draft, entries, writes, reads} = projectFixture();
  const path = destination(app, draft.question);
  await assert.rejects(createProject(app,{...draft,question:" "},path,en), /question/);
  await assert.rejects(createProject(app,{...draft,refs:[]},path,en), /source/);
  entries.delete("Notes/Review.md");
  await assert.rejects(createProject(app,draft,path,en), /moved/);
  await assert.rejects(prepareContext(app,draft,en), /moved/);
  assert.deepEqual(writes, []);
  assert.deepEqual(reads, []);
});

test("preview only reads the selected source, includes the outcome, excludes metadata and flags omissions", async () => {
  const {app, draft, reads, writes} = projectFixture();
  draft.refs[0].file.content += "a".repeat(2000) + "Result: 6 attended.";
  const prompt = await prepareContext(app, draft, en);
  assert.deepEqual(reads, ["Notes/Review.md"]);
  assert.match(prompt, /18 registered/);
  assert.match(prompt, /Middle omitted/);
  assert.match(prompt, /Result: 6 attended/);
  assert.doesNotMatch(prompt,/unrelated|private: omit/);
  assert.deepEqual(writes,[]);
});
