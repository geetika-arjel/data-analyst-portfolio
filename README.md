# Geetika Arjel — Data & Business Analytics Portfolio

**Live Portfolio:** https://geetika-portfolio-dsl2.onrender.com *(hosted on Render's free tier — may take ~50s to wake up on first visit)*

A Flask-based personal developer and analytics portfolio showcasing projects, skills, education, achievements, resume access, and interactive inquiries.

## Tech Stack
- **Backend & Web Framework:** Python, Flask
- **Database:** SQLite, SQLAlchemy
- **Frontend:** HTML5, CSS3, JavaScript, Jinja2 templates
- **Data & Analytics Focus:** Python, SQL, Pandas, EDA, ETL, Power BI, Excel
- **Version Control & Deployment:** Git, GitHub, Render

## Project Structure

```text
data-analyst-portfolio/
├── app.py
├── requirements.txt
├── .gitignore
├── README.md
├── static/
│   ├── Geetika_Arjel_Resume.pdf
│   ├── css/style.css
│   ├── images/geet.jpeg
│   └── js/main.js
└── templates/
    ├── base.html
    ├── index.html
    ├── about.html
    ├── project.html
    ├── skills.html
    ├── education.html
    ├── achievements.html
    ├── contact.html
    ├── login.html
    ├── admin.html
    └── messages.html
```

## Running Locally

1. Clone the repository and open the folder:
   ```bash
   git clone [https://github.com/geetika-arjel/data-analyst-portfolio.git](https://github.com/geetika-arjel/data-analyst-portfolio.git)
   cd data-analyst-portfolio
   ```

2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. Set up your `.env` file (with `SECRET_KEY` and any local config variables) and run the app:
   ```bash
   python app.py
   ```