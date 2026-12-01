import os
from datetime import datetime
from dotenv import load_dotenv
from flask import Flask, render_template, request, redirect, url_for, flash, session, send_from_directory
from flask_sqlalchemy import SQLAlchemy

# Load secret variables from your local .env file
load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY')

basedir = os.path.abspath(os.path.dirname(__file__))
instance_dir = os.path.join(basedir, 'instance')
os.makedirs(instance_dir, exist_ok=True)

app.config['SQLALCHEMY_DATABASE_URI'] = f"sqlite:///{os.path.join(instance_dir, 'portfolio.db')}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ==========================================
# 1. DATABASE MODELS
# ==========================================

class ContactMessage(db.Model):
    __tablename__ = 'contact_messages'
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    subject = db.Column(db.String(150), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Project(db.Model):
    __tablename__ = 'projects'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(150), nullable=False)
    badge = db.Column(db.String(50), default="Analytics")
    description = db.Column(db.Text, nullable=False)
    tags = db.Column(db.String(200), nullable=False)
    link = db.Column(db.String(250), default="")

class Skill(db.Model):
    __tablename__ = 'skills'
    id = db.Column(db.Integer, primary_key=True)
    category = db.Column(db.String(100), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    category_description = db.Column(db.String(250), default="")

class Achievement(db.Model):
    __tablename__ = 'achievements'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    badge = db.Column(db.String(100), default="Milestone")
    description = db.Column(db.Text, nullable=False)
    icon = db.Column(db.String(10), default="🌟")
    is_publication = db.Column(db.Boolean, default=False)
    paper_link = db.Column(db.String(350), default="")

with app.app_context():
    db.create_all()


# ==========================================
# 2. SECURE AUTHENTICATION
# ==========================================

@app.route('/login', methods=['GET', 'POST'])
def login():
    if session.get('is_admin'):
        return redirect(url_for('admin_dashboard'))

    if request.method == 'POST':
        user = request.form.get('username', '').strip()
        pwd = request.form.get('password', '').strip()

        admin_user = os.environ.get('ADMIN_USERNAME')
        admin_pass = os.environ.get('ADMIN_PASSWORD')

        if admin_user and admin_pass and user == admin_user and pwd == admin_pass:
            session['is_admin'] = True
            session['admin_user'] = user
            flash('Successfully authenticated as Administrator!', 'success')
            return redirect(url_for('admin_dashboard'))
        else:
            flash('Invalid username or password. Access Denied.', 'danger')

    return render_template('login.html')

@app.route('/logout')
def logout():
    session.pop('is_admin', None)
    session.pop('admin_user', None)
    flash('Logged out successfully.', 'success')
    return redirect(url_for('home'))


# ==========================================
# 3. PUBLIC ROUTES
# ==========================================

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/about')
def about():
    return render_template('about.html')

@app.route('/education')
def education():
    return render_template('education.html')

@app.route('/skills')
def skills():
    all_skills = Skill.query.order_by(Skill.category.asc(), Skill.id.asc()).all()
    grouped_skills = {}
    category_descriptions = {}
    for item in all_skills:
        grouped_skills.setdefault(item.category, []).append(item)
        if item.category_description and item.category not in category_descriptions:
            category_descriptions[item.category] = item.category_description

    return render_template('skills.html', grouped_skills=grouped_skills, cat_desc=category_descriptions)

@app.route('/project')
@app.route('/projects')
def projects():
    custom_projects = Project.query.order_by(Project.id.desc()).all()
    return render_template('project.html', custom_projects=custom_projects)

@app.route('/achievements')
def achievements():
    custom_achievements = Achievement.query.all()
    return render_template('achievements.html', custom_achievements=custom_achievements)

@app.route('/contact', methods=['GET', 'POST'])
def contact():
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip()
        subject = request.form.get('subject', '').strip()
        message = request.form.get('message', '').strip()

        if name and email and subject and message:
            new_inquiry = ContactMessage(name=name, email=email, subject=subject, message=message)
            db.session.add(new_inquiry)
            db.session.commit()
            return "Saved to DB", 200

    return render_template('contact.html')

@app.route('/download-resume')
def download_resume():
    static_dir = os.path.join(app.root_path, 'static')
    for filename in ['Geetika_Arjel_Resume.pdf', 'resume.pdf']:
        file_path = os.path.join(static_dir, filename)
        if os.path.exists(file_path):
            return send_from_directory(static_dir, filename, as_attachment=True, download_name='Geetika_Arjel_Resume.pdf')
            
    img_dir = os.path.join(static_dir, 'images')
    for filename in ['Geetika_Arjel_Resume.pdf', 'resume.pdf']:
        file_path = os.path.join(img_dir, filename)
        if os.path.exists(file_path):
            return send_from_directory(img_dir, filename, as_attachment=True, download_name='Geetika_Arjel_Resume.pdf')

    flash('Resume PDF is currently being updated.', 'danger')
    return redirect(url_for('home'))


# ==========================================
# 4. ADMIN ROUTES
# ==========================================

@app.route('/admin')
def admin_dashboard():
    if not session.get('is_admin'):
        flash('Access Restricted: Please login with administrator credentials.', 'danger')
        return redirect(url_for('login'))

    projects = Project.query.order_by(Project.id.desc()).all()
    skills = Skill.query.order_by(Skill.category.asc(), Skill.id.asc()).all()
    achievements = Achievement.query.all()
    messages = ContactMessage.query.order_by(ContactMessage.created_at.desc()).all()

    existing_categories = sorted(list(set(s.category for s in skills))) if skills else [
        "Data & Analytics", "AI & Web Development", "Databases & Systems", "IoT & Simulation"
    ]

    return render_template('admin.html',
                           projects=projects,
                           skills=skills,
                           existing_categories=existing_categories,
                           achievements=achievements,
                           messages=messages)

@app.route('/messages')
def view_messages():
    if not session.get('is_admin'):
        flash('Unauthorized! Only the administrator can view database inquiries.', 'danger')
        return redirect(url_for('login'))

    all_messages = ContactMessage.query.order_by(ContactMessage.created_at.desc()).all()
    return render_template('messages.html', messages=all_messages)


# --- DYNAMIC CRUD OPERATIONS ---

@app.route('/admin/skill/add', methods=['POST'])
def add_skill():
    if not session.get('is_admin'):
        return redirect(url_for('login'))

    category_select = request.form.get('category_select', '').strip()
    category_custom = request.form.get('category_custom', '').strip()
    category_desc = request.form.get('category_desc', '').strip()
    name = request.form.get('name', '').strip()

    category = category_custom if category_custom else category_select

    if category and name:
        new_sk = Skill(category=category, name=name, category_description=category_desc)
        db.session.add(new_sk)
        db.session.commit()
        flash(f'Skill "{name}" added under "{category}" successfully!', 'success')
    else:
        flash('Please provide both skill name and category.', 'danger')

    return redirect(url_for('admin_dashboard'))

@app.route('/admin/skill/delete/<int:id>', methods=['POST'])
def delete_skill(id):
    if not session.get('is_admin'):
        return redirect(url_for('login'))

    sk = Skill.query.get_or_404(id)
    name = sk.name
    cat = sk.category
    db.session.delete(sk)
    db.session.commit()
    flash(f'Skill "{name}" removed from "{cat}".', 'success')
    return redirect(url_for('admin_dashboard'))

@app.route('/admin/project/add', methods=['POST'])
def add_project():
    if not session.get('is_admin'):
        return redirect(url_for('login'))

    title = request.form.get('title', '').strip()
    badge = request.form.get('badge', 'Analytics').strip()
    description = request.form.get('description', '').strip()
    tags = request.form.get('tags', '').strip()
    link = request.form.get('link', '').strip()

    if title and description and tags:
        db.session.add(Project(title=title, badge=badge, description=description, tags=tags, link=link))
        db.session.commit()
        flash('Project added successfully!', 'success')
    else:
        flash('Please fill all mandatory project fields.', 'danger')

    return redirect(url_for('admin_dashboard'))

@app.route('/admin/project/delete/<int:id>', methods=['POST'])
def delete_project(id):
    if not session.get('is_admin'):
        return redirect(url_for('login'))

    proj = Project.query.get_or_404(id)
    db.session.delete(proj)
    db.session.commit()
    flash('Project deleted.', 'success')
    return redirect(url_for('admin_dashboard'))

@app.route('/admin/achievement/add', methods=['POST'])
def add_achievement():
    if not session.get('is_admin'):
        return redirect(url_for('login'))

    title = request.form.get('title', '').strip()
    badge = request.form.get('badge', 'Milestone').strip()
    description = request.form.get('description', '').strip()
    icon = request.form.get('icon', '🌟').strip()
    is_pub = 'is_publication' in request.form
    paper_link = request.form.get('paper_link', '').strip()

    if title and description:
        db.session.add(Achievement(title=title, badge=badge, description=description, icon=icon, is_publication=is_pub, paper_link=paper_link))
        db.session.commit()
        flash('Achievement added!', 'success')
    else:
        flash('Please fill title and description.', 'danger')

    return redirect(url_for('admin_dashboard'))

@app.route('/admin/achievement/delete/<int:id>', methods=['POST'])
def delete_achievement(id):
    if not session.get('is_admin'):
        return redirect(url_for('login'))

    ach = Achievement.query.get_or_404(id)
    db.session.delete(ach)
    db.session.commit()
    flash('Achievement deleted.', 'success')
    return redirect(url_for('admin_dashboard'))


if __name__ == '__main__':
    app.run(debug=True)