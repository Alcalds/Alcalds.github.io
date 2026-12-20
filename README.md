# Joselito R. Alcalde

**Web Developer & Digital Solutions Specialist** · Philippines  
Portfolio V15.0 — Signature Edition

[Portfolio](https://alcalds.github.io/) · [Recruiter View](https://alcalds.github.io/recruiter.html) · [Selected Work](https://alcalds.github.io/work-samples.html) · [Digital Lab](https://alcalds.github.io/digital-lab.html) · [Contact](https://alcalds.github.io/#contact)

I build and maintain responsive websites, automate document intake and turn recurring reports into information people can act on. This portfolio brings those three parts of my work together.

If you’re hiring, **Recruiter View** is the quickest way to find my experience, client work, résumé, CV and contact details. For a closer look at how I solve problems, start with one of the case studies below.

## Client websites

| Project | What to explore |
| --- | --- |
| [Kingfisher Park](https://www.kingfisherpark.com/) | Follow a visitor from exploring the park to comparing activities and checking a booking date. The [case study](kingfisher-park-case-study.html) shows how I organized that journey across desktop and mobile using Wix Studio, Velo and Wix Bookings. |
| [Regalo ng Kilit Foundation](https://regalongkilit.org/) | Explore the [four-chapter homepage](rnk-foundation-case-study.html) and see how I used layered scenes and responsive navigation to introduce the foundation’s biodiversity work and community programs. |

The previews show captured website states. For current content and booking availability, visit the client websites directly.

## Automation, reporting and documentation

My public-service work involved recurring submissions from 18 reporting units. The following examples explain how I handled missing information, duplicate records and document quality while keeping operational records private.

- [Email and document automation](automation-case-study.html) follows a message from Gmail through attachment handling in Drive to registration in Sheets.
- [Data consolidation and reporting](data-reporting-case-study.html) shows how I standardized submissions and identified records requiring follow-up.
- [Document editing and layout](documentation-formatting-case-study.html) compares source text with an edited version and a formatted PDF.

The interactive reconstructions use fictional records. The case studies identify historical work separately.

## Digital Lab

Six independent browser experiments let you test a decision and see its consequences. The examples use illustrative prices, simulated messages and synthetic reporting data.

| Experiment | Try it |
| --- | --- |
| [Cinematic Scene Builder](https://alcalds.github.io/digital-lab.html#scene) | Change the lighting, move the viewpoint and turn off depth to compare the layers. |
| [Dynamic Pricing Engine](https://alcalds.github.io/digital-lab.html#pricing) | Pin a four-person quote, increase the group to six and compare the total with the price per person. |
| [Automation Workflow Simulator](https://alcalds.github.io/digital-lab.html#automation) | Process the queue, inspect a duplicate and retry a failed save. |
| [Interactive Analytics Dashboard](https://alcalds.github.io/digital-lab.html#analytics) | Filter by month and category, inspect exceptions and export the matching rows as CSV. |
| [Structured AI Prompt Builder](https://alcalds.github.io/digital-lab.html#prompt) | Load a template, remove a required instruction and use the review step to find the gap. Prompts are assembled locally without calling an AI model. |
| [Responsive Design Playground](https://alcalds.github.io/digital-lab.html#responsive) | Narrow the preview, repair an overflowing layout and download the resulting CSS. |

## How the portfolio works

The portfolio uses HTML, CSS and vanilla JavaScript on GitHub Pages. It requires no package installation or build step. I used AI assistance for development and troubleshooting. The portfolio code is separate from the Wix Studio implementations shown in the client case studies.

| Files | Responsibility |
| --- | --- |
| `index.html`, `design.css`, `design.js` | Homepage layout, scroll-linked project previews and manual controls |
| `work-samples.html`, `*-case-study.html` | Project index, client captures and interactive work samples |
| `digital-lab.html`, `lab-integration.js`, `*-study.js` | Experiment navigation, browser interactions and exports |
| `about.html`, `recruiter.html` | Professional background and direct access to application documents |
| `script.js` | Shared navigation and theme preferences |
| `assets/` | Images, video, local fonts and public PDFs |

## Preview locally

From the directory containing `index.html`, run the following command with Python 3 installed.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000/). Use the local navigation to explore your copy. The absolute links in this README open the public website, which may be running a different version.

**The contact form can send real inquiries even during local previews.** Avoid submitting test messages. The Google Apps Script backend, private inquiry register and Gmail notifications are managed separately. If you save a prompt draft, it remains in that browser until you delete it or clear site data.

## Credits and reuse

Manrope and Lora are bundled under the SIL Open Font License 1.1. See the [Manrope license](assets/Manrope-license.txt) and [Lora license](assets/Lora-license.txt).

Client branding, website captures, footage, personal photography and professional documents remain the property of their respective rights holders. Please obtain permission before reusing these materials.
