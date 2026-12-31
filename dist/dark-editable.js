/*!
 * DarkEditable.js v2.1.8
 * License: MIT
 */
import { Popover as e } from "bootstrap";
import './dark-editable.css';// src/Modes/BaseMode.ts
var t = class e {
	context;
	constructor(t) {
		if (this.constructor === e) throw Error("It's abstract class");
		this.context = t;
	}
	event_show() {
		if (this.context.typeElement.hideError(), !this.context.typeElement.element) throw Error("Element is missing!");
		this.context.typeElement.element.value = this.context.getValue(), this.context.element.dispatchEvent(new CustomEvent("show", { detail: { DarkEditable: this.context } }));
	}
	event_shown() {
		this.context.element.dispatchEvent(new CustomEvent("shown", { detail: { DarkEditable: this.context } }));
	}
	event_hide() {
		this.context.element.dispatchEvent(new CustomEvent("hide", { detail: { DarkEditable: this.context } }));
	}
	event_hidden() {
		this.context.element.dispatchEvent(new CustomEvent("hidden", { detail: { DarkEditable: this.context } }));
	}
	init() {
		throw Error("Method `init` not define!");
	}
	enable() {
		throw Error("Method `enable` not define!");
	}
	disable() {
		throw Error("Method `disable` not define!");
	}
	hide() {
		throw Error("Method `hide` not define!");
	}
}, 
// src/Modes/PopupMode.ts
n = class extends t {
	popover = null;
	init() {
		let t = {
			container: "body",
			content: this.context.typeElement.create(),
			html: !0,
			customClass: "dark-editable",
			title: this.context.options.title
		};
		this.popover = new e(this.context.element, Object.assign(t, this.context.options.popoverOptions)), this.context.element.addEventListener("show.bs.popover", () => {
			this.event_show();
		}), this.context.element.addEventListener("shown.bs.popover", () => {
			this.event_shown();
		}), this.context.element.addEventListener("hide.bs.popover", () => {
			this.event_hide();
		}), this.context.element.addEventListener("hidden.bs.popover", () => {
			this.event_hidden();
		}), document.addEventListener("click", (e) => {
			let t = e.target;
			if (this.popover && t === this.popover.tip || t === this.context.element) return;
			let n = t.parentNode;
			for (; n;) {
				if (n === this.popover.tip) return;
				n = n.parentNode;
			}
			this.hide();
		});
	}
	enable() {
		this.popover && this.popover.enable();
	}
	disable() {
		this.popover && this.popover.disable();
	}
	hide() {
		this.popover && this.popover.hide();
	}
}, 
// src/Modes/InlineMode.ts
r = class extends t {
	init() {
		let e = () => {
			if (!this.context.options.disabled) {
				let t = this.context.typeElement.create();
				this.event_show(), this.context.element.removeEventListener("click", e), this.context.element.innerHTML = "", this.context.element.append(t), this.event_shown();
			}
		};
		this.context.element.addEventListener("click", e);
	}
	enable() {}
	disable() {}
	hide() {
		this.event_hide(), this.context.element.innerHTML = this.context.getValue(), setTimeout(() => {
			this.init(), this.event_hidden();
		}, 100);
	}
}, 
// src/Types/BaseType.ts
i = class e {
	context;
	element = null;
	error = null;
	form = null;
	load = null;
	buttons = {
		success: null,
		cancel: null
	};
	constructor(t) {
		if (this.constructor === e) throw Error("It's abstract class");
		this.context = t;
	}
	create() {
		throw Error("Method `create` not define!");
	}
	createContainer(e) {
		let t = document.createElement("div");
		return this.element = e, this.error = this.createContainerError(), this.form = this.createContainerForm(), this.load = this.createContainerLoad(), this.form.append(e, this.load), this.buttons.success = null, this.buttons.cancel = null, this.context.options.showbuttons && (this.buttons.success = this.createButtonSuccess(), this.buttons.cancel = this.createButtonCancel(), this.form.append(this.buttons.success, this.buttons.cancel)), t.append(this.error, this.form), t;
	}
	createContainerError() {
		let e = document.createElement("div");
		return e.classList.add("text-danger", "fst-italic", "mb-2", "fw-bold"), e.style.display = "none", e;
	}
	createContainerForm() {
		let e = document.createElement("form");
		return e.classList.add("d-flex", "align-items-start"), e.style.gap = "10px", e.addEventListener("submit", async (e) => {
			e.preventDefault();
			let t = this.getValue();
			if (this.context.options.send && this.context.options.id && this.context.options.url && this.context.getValue() !== t) {
				this.showLoad();
				let e;
				try {
					let n = await this.ajax(t);
					e = n.ok ? await this.context.success(n, t) : await this.context.error(n, t) || `${n.status} ${n.statusText}`;
				} catch (t) {
					console.error(t), e = t;
				}
				e ? (this.setError(e), this.showError()) : (this.setError(""), this.hideError(), this.context.setValue(this.getValue()), this.context.modeElement.hide(), this.initText()), this.hideLoad();
			} else this.context.setValue(this.getValue()), this.context.modeElement.hide(), this.initText();
			this.context.element.dispatchEvent(new CustomEvent("save", { detail: { DarkEditable: this.context } }));
		}), e;
	}
	createContainerLoad() {
		let e = document.createElement("div");
		e.style.display = "none", e.style.position = "absolute", e.style.background = "white", e.style.width = "100%", e.style.height = "100%", e.style.top = "0", e.style.left = "0";
		let t = document.createElement("div");
		return t.classList.add("dark-editable-loader"), e.append(t), e;
	}
	createButton() {
		let e = document.createElement("button");
		return e.type = "button", e.classList.add("btn", "btn-sm"), e;
	}
	createButtonSuccess() {
		let e = this.createButton();
		return e.type = "submit", e.classList.add("btn-success"), e.innerHTML = "<i class=\"fa-solid fa-check\"></i>", e;
	}
	createButtonCancel() {
		let e = this.createButton();
		return e.classList.add("btn-danger"), e.innerHTML = "<i class=\"fa-solid fa-times\"></i>", e.addEventListener("click", () => {
			this.context.modeElement.hide();
		}), e;
	}
	hideLoad() {
		this.load && (this.load.style.display = "none");
	}
	showLoad() {
		this.load && (this.load.style.display = "block");
	}
	ajax(e) {
		let t = this.context.options.url;
		if (!t) throw Error("URL is required!");
		if (!this.context.options.id) throw Error("pk is required!");
		if (!this.context.options.name) throw Error("Name is required!");
		let n = {
			id: this.context.options.id,
			name: this.context.options.name,
			value: e
		}, r = { ...this.context.options.ajaxOptions };
		if (r.method?.toUpperCase() === "GET") delete r.body, t += (t.includes("?") ? "&" : "?") + new URLSearchParams(n);
		else {
			let e = new FormData();
			Object.entries(n).forEach(([t, n]) => e.append(t, n)), r.body = e;
		}
		return fetch(t, r);
	}
	async successResponse(e, t) {}
	async errorResponse(e, t) {}
	setError(e) {
		this.error && (this.error.innerHTML = e);
	}
	showError() {
		this.error && (this.error.style.display = "block");
	}
	hideError() {
		this.error && (this.error.style.display = "none");
	}
	createElement(e) {
		let t = document.createElement(e);
		return t.classList.add("form-control"), this.context.options.required && (t.required = this.context.options.required), this.context.options.placeholder && (t.placeholder = this.context.options.placeholder), this.context.options.showbuttons || t.addEventListener("change", () => {
			this.form && this.form.dispatchEvent(new Event("submit"));
		}), this.add_focus(t), t;
	}
	add_focus(e) {
		this.context.element.addEventListener("shown", function() {
			e.focus();
		});
	}
	initText() {
		return this.context.getValue() === "" ? (this.context.element.innerHTML = this.context.options.emptytext || "", !0) : (this.context.element.innerHTML = this.context.getValue(), !1);
	}
	initOptions() {}
	getValue() {
		return this.element ? this.element.value : "";
	}
}, 
// src/Types/InputType.ts
a = class extends i {
	create() {
		let e = this.createElement("input");
		e.type = typeof this.context.options.type == "string" ? this.context.options.type : "text";
		let { options: t = {} } = this.context;
		e.type = typeof t.type == "string" ? t.type : "text";
		let n = t.attributes || {}, r = [
			"step",
			"min",
			"max",
			"minlength",
			"maxlength",
			"pattern",
			"placeholder",
			"required",
			"readonly",
			"disabled",
			"autocomplete",
			"autofocus",
			"name",
			"value"
		];
		for (let [t, i] of Object.entries(n)) r.includes(t) && i !== void 0 && e.setAttribute(t, String(i));
		return this.createContainer(e);
	}
}, 
// src/Types/TextAreaType.ts
o = class extends i {
	create() {
		let e = this.createElement("textarea");
		return this.createContainer(e);
	}
}, 
// src/Types/SelectType.ts
s = class extends i {
	create() {
		let e = this.createElement("select");
		return this.context.options.source && Array.isArray(this.context.options.source) && this.context.options.source.forEach((t) => {
			let n = document.createElement("option");
			n.value = t.value, n.innerHTML = t.text, e.append(n);
		}), this.createContainer(e);
	}
	initText() {
		if (this.context.element.innerHTML = this.context.options.emptytext || "", this.context.getValue() !== "" && this.context.options.source && Array.isArray(this.context.options.source) && this.context.options.source.length > 0) for (let e = 0; e < this.context.options.source.length; e++) {
			let t = this.context.options.source[e];
			if (t.value == this.context.getValue()) return this.context.element.innerHTML = t.text, !1;
		}
		return !0;
	}
	initOptions() {
		this.context.get_opt("source", []), this.context.options && typeof this.context.options.source == "string" && this.context.options.source !== "" && (this.context.options.source = JSON.parse(this.context.options.source));
	}
}, 
// src/Types/DateType.ts
c = class extends i {
	create() {
		let e = this.createElement("input");
		return e.type = "date", this.createContainer(e);
	}
	initText() {
		let e = this.context.getValue();
		return e === "" ? (this.context.element.innerHTML = this.context.options.emptytext || "", !0) : (this.context.element.innerHTML = e, !1);
	}
	initOptions() {
		this.context.setValue(this.context.getValue());
	}
}, 
// src/Types/DateTimeType.ts
l = class extends c {
	create() {
		let e = this.createElement("input");
		return e.type = "datetime-local", this.createContainer(e);
	}
	initOptions() {
		this.context.setValue(this.context.getValue());
	}
}, 
// src/dark-editable.ts
u = class {
	element;
	options;
	typeElement;
	modeElement;
	constructor(e, t = {}) {
		this.element = e, this.options = { ...t }, this.init_options(), this.typeElement = this.route_type(), this.typeElement.initOptions(), this.modeElement = this.route_mode(), this.modeElement.init(), this.setValue(this.getValue()), this.init_style(), this.options.disabled && this.disable(), this.element.dispatchEvent(new CustomEvent("init", { detail: { DarkEditable: this } }));
	}
	get_opt(e, t) {
		return this.options[e] = this.element.dataset?.[e] ?? this.options?.[e] ?? t;
	}
	get_opt_bool(e, t) {
		if (this.get_opt(e, t), typeof this.options[e] != "boolean") {
			if (this.options[e] === "true") {
				this.options[e] = !0;
				return;
			}
			if (this.options[e] === "false") {
				this.options[e] = !1;
				return;
			}
			this.options[e] = t;
		}
	}
	init_options() {
		this.get_opt("value", this.element.innerHTML), this.get_opt("name", this.element.id), this.get_opt("id", null), this.get_opt("title", ""), this.get_opt("type", "text"), this.get_opt("emptytext", "Empty"), this.get_opt("placeholder", this.element.getAttribute("placeholder")), this.get_opt("mode", "popup"), this.get_opt("url", null), this.get_opt("ajaxOptions", {}), this.options.ajaxOptions = Object.assign({
			method: "POST",
			dataType: "text",
			headers: { RequestVerificationToken: document.querySelector("input[name=\"__RequestVerificationToken\"]")?.value }
		}, this.options.ajaxOptions), this.get_opt_bool("send", !0), this.get_opt_bool("disabled", !1), this.get_opt_bool("required", !1), this.get_opt_bool("showbuttons", !0), this.options?.success && typeof this.options?.success == "function" && (this.success = this.options.success), this.options?.error && typeof this.options?.error == "function" && (this.error = this.options.error), this.get_opt("attributes", {}), this.get_opt("popoverOptions", {});
	}
	init_text() {
		let e = "dark-editable-element-empty";
		this.element.classList.remove(e), this.typeElement.initText() && this.element.classList.add(e);
	}
	init_style() {
		this.element.classList.add("dark-editable-element");
	}
	route_mode() {
		switch (this.options.mode) {
			default: throw Error(`Mode ${this.options.mode} not found!`);
			case "popup": return new n(this);
			case "inline": return new r(this);
		}
	}
	route_type() {
		if (this.options.type && typeof this.options.type != "string") return new this.options.type(this);
		switch (this.options.type) {
			case "text":
			case "password":
			case "email":
			case "url":
			case "tel":
			case "number":
			case "range":
			case "time": return new a(this);
			case "textarea": return new o(this);
			case "select": return new s(this);
			case "date": return new c(this);
			case "datetime": return new l(this);
		}
		throw Error("Undefined type");
	}
	async success(e, t) {
		return await this.typeElement.successResponse(e, t);
	}
	async error(e, t) {
		return await this.typeElement.errorResponse(e, t);
	}
	enable() {
		this.options.disabled = !1, this.element.classList.remove("dark-editable-element-disabled"), this.modeElement.enable();
	}
	disable() {
		this.options.disabled = !0, this.element.classList.add("dark-editable-element-disabled"), this.modeElement.disable();
	}
	setValue(e) {
		this.options.value = e, this.init_text();
	}
	getValue() {
		return this.options.value ?? "";
	}
	getOption(e) {
		return this.options[e] ?? null;
	}
};
export { u as default };

//# sourceMappingURL=dark-editable.js.map