# Content Images Guide

Store all cover images, diagrams, schematics, and photos used in **articles**, **tutorials**, and **news** inside this folder (`content/images/`).

Every image placed here is automatically bundled by Vite during the build so it works reliably on GitHub Pages (including subpath deployments) and passes the site's strict Content Security Policy.

## How to Reference Images

### 1. As a Post Cover Image (in frontmatter)
```yaml
coverImage: cover-distributed-systems.jpg
coverCaption: "Fig. 1 — System overview."
```

### 2. Inside Markdown Body Text
```markdown
![Block diagram of the STM32 power-on sequence](../images/cover-distributed-systems.jpg)
```

You can also reference images simply by filename (e.g., `![Caption](my-diagram.png)`), and the site will resolve them automatically from `content/images/`.

*(For About page portraits and workspace photos, use `content/about/images/` instead.)*
