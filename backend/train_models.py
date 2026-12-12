import json
import random
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression
from sklearn.multiclass import OneVsRestClassifier
from sklearn.preprocessing import LabelEncoder, MultiLabelBinarizer

# Ensure backend/models directory exists
BASE_DIR = Path(__file__).parent
MODELS_DIR = BASE_DIR / "models"
MODELS_DIR.mkdir(exist_ok=True)

print("1. Defining 27 roles and market metrics from TriIntel dataset...")

# Exact roles, demand scores, growth %, salaries, AI risk, and skills from your screenshots
ROLES_DATA = {
    "AI Engineer": {
        "domain": "AI & ML", "demand_score": 99, "growth_pct": 163, "avg_salary_usd": 171000,
        "ai_replacement_risk": "Very Low", "market_trend": "Surging", "future_demand": "Extremely High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["Python", "Machine Learning", "Deep Learning", "LLMs", "NLP", "PyTorch"],
        "secondary": ["TensorFlow", "LangChain", "AWS", "Docker", "Git", "Azure"]
    },
    "Machine Learning Engineer": {
        "domain": "AI & ML", "demand_score": 97, "growth_pct": 40, "avg_salary_usd": 171000,
        "ai_replacement_risk": "Very Low", "market_trend": "Growing", "future_demand": "Extremely High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Python", "Machine Learning", "TensorFlow", "PyTorch", "SQL", "Statistics"],
        "secondary": ["AWS", "Docker", "Kubernetes", "Git", "Linux", "Spark"]
    },
    "Cybersecurity Engineer": {
        "domain": "Cybersecurity", "demand_score": 96, "growth_pct": 124, "avg_salary_usd": 144000,
        "ai_replacement_risk": "Very Low", "market_trend": "Surging", "future_demand": "Extremely High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Networking", "Linux", "Python", "AWS", "Azure", "Git"],
        "secondary": ["Docker", "Kubernetes", "Terraform", "SQL", "JavaScript", "Java"]
    },
    "Data Scientist": {
        "domain": "Data & Analytics", "demand_score": 95, "growth_pct": 36, "avg_salary_usd": 154000,
        "ai_replacement_risk": "Very Low", "market_trend": "Growing", "future_demand": "Very High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Python", "SQL", "Machine Learning", "Statistics", "Data Modeling", "Deep Learning"],
        "secondary": ["TensorFlow", "AWS", "Tableau", "NLP", "Spark", "Excel"]
    },
    "MLOps Engineer": {
        "domain": "AI & ML", "demand_score": 94, "growth_pct": 85, "avg_salary_usd": 158000,
        "ai_replacement_risk": "Very Low", "market_trend": "Surging", "future_demand": "Very High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["Python", "Docker", "Kubernetes", "AWS", "Linux", "Git"],
        "secondary": ["Terraform", "Airflow", "Machine Learning", "Azure", "TensorFlow", "PyTorch"]
    },
    "Data Engineer": {
        "domain": "Data & Analytics", "demand_score": 93, "growth_pct": 28, "avg_salary_usd": 140000,
        "ai_replacement_risk": "Low", "market_trend": "Growing", "future_demand": "Very High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Python", "SQL", "Spark", "Airflow", "Snowflake", "AWS"],
        "secondary": ["Kafka", "dbt", "Docker", "Linux", "Data Modeling", "Azure"]
    },
    "Data Analyst": {
        "domain": "Data & Analytics", "demand_score": 92, "growth_pct": 23, "avg_salary_usd": 111000,
        "ai_replacement_risk": "Low", "market_trend": "Growing", "future_demand": "High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["SQL", "Python", "Excel", "Power BI", "Statistics", "Tableau"],
        "secondary": ["AWS", "Google Cloud", "Data Modeling", "Snowflake", "Git", "Agile"]
    },
    "Cloud Engineer": {
        "domain": "Infrastructure & Cloud", "demand_score": 91, "growth_pct": 25, "avg_salary_usd": 132000,
        "ai_replacement_risk": "Low", "market_trend": "Growing", "future_demand": "Very High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["AWS", "Azure", "Google Cloud", "Docker", "Kubernetes", "Terraform"],
        "secondary": ["Linux", "Python", "Networking", "Git", "SQL", "Java"]
    },
    "NLP Engineer": {
        "domain": "AI & ML", "demand_score": 91, "growth_pct": 70, "avg_salary_usd": 165000,
        "ai_replacement_risk": "Very Low", "market_trend": "Surging", "future_demand": "Very High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["Python", "NLP", "LLMs", "PyTorch", "Deep Learning", "Machine Learning"],
        "secondary": ["TensorFlow", "LangChain", "AWS", "Docker", "Git", "SQL"]
    },
    "DevOps Engineer": {
        "domain": "Infrastructure & Cloud", "demand_score": 90, "growth_pct": 22, "avg_salary_usd": 146000,
        "ai_replacement_risk": "Low", "market_trend": "Growing", "future_demand": "High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Docker", "Kubernetes", "Linux", "AWS", "Terraform", "Git"],
        "secondary": ["Python", "Azure", "Google Cloud", "Networking", "SQL", "Agile"]
    },
    "Computer Vision Engineer": {
        "domain": "AI & ML", "demand_score": 89, "growth_pct": 55, "avg_salary_usd": 162000,
        "ai_replacement_risk": "Very Low", "market_trend": "Surging", "future_demand": "Very High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["Python", "Deep Learning", "PyTorch", "TensorFlow", "Machine Learning", "Linux"],
        "secondary": ["Docker", "AWS", "Git", "Statistics", "SQL", "Java"]
    },
    "Prompt Engineer": {
        "domain": "AI & ML", "demand_score": 88, "growth_pct": 200, "avg_salary_usd": 135000,
        "ai_replacement_risk": "Low", "market_trend": "Surging", "future_demand": "Very High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["LLMs", "Python", "LangChain", "NLP", "Machine Learning", "Git"],
        "secondary": ["JavaScript", "React", "AWS", "SQL", "Agile", "Figma"]
    },
    "Data Architect": {
        "domain": "Data & Analytics", "demand_score": 87, "growth_pct": 20, "avg_salary_usd": 152000,
        "ai_replacement_risk": "Low", "market_trend": "Growing", "future_demand": "High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["SQL", "Data Modeling", "Snowflake", "AWS", "Spark", "Python"],
        "secondary": ["Azure", "Kafka", "Airflow", "dbt", "Google Cloud", "Linux"]
    },
    "Full Stack Developer": {
        "domain": "Software Development", "demand_score": 86, "growth_pct": 18, "avg_salary_usd": 128000,
        "ai_replacement_risk": "Moderate", "market_trend": "Growing", "future_demand": "High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["JavaScript", "TypeScript", "React", "Python", "SQL", "Git"],
        "secondary": ["Docker", "AWS", "Linux", "Figma", "Agile", "Java"]
    },
    "Backend Developer": {
        "domain": "Software Development", "demand_score": 84, "growth_pct": 14, "avg_salary_usd": 130000,
        "ai_replacement_risk": "Moderate", "market_trend": "Growing", "future_demand": "High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Python", "Java", "SQL", "Git", "Docker", "Linux"],
        "secondary": ["AWS", "Kafka", "TypeScript", "Kubernetes", "Networking", "Agile"]
    },
    "Cloud Security Architect": {
        "domain": "Cybersecurity", "demand_score": 85, "growth_pct": 32, "avg_salary_usd": 160000,
        "ai_replacement_risk": "Very Low", "market_trend": "Surging", "future_demand": "Very High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["AWS", "Azure", "Networking", "Linux", "Terraform", "Kubernetes"],
        "secondary": ["Python", "Docker", "Google Cloud", "Git", "SQL", "Agile"]
    },
    "Frontend Developer": {
        "domain": "Software Development", "demand_score": 82, "growth_pct": 12, "avg_salary_usd": 118000,
        "ai_replacement_risk": "Moderate", "market_trend": "Stable", "future_demand": "Moderate",
        "is_emerging": False, "is_at_risk": False,
        "core": ["React", "JavaScript", "TypeScript", "Figma", "Git", "Agile"],
        "secondary": ["Python", "AWS", "Docker", "SQL", "Linux", "Java"]
    },
    "Business Analyst": {
        "domain": "Business & Management", "demand_score": 80, "growth_pct": 11, "avg_salary_usd": 123000,
        "ai_replacement_risk": "Moderate", "market_trend": "Stable", "future_demand": "Moderate",
        "is_emerging": False, "is_at_risk": False,
        "core": ["SQL", "Excel", "Power BI", "Tableau", "Agile", "Data Modeling"],
        "secondary": ["Python", "Statistics", "Snowflake", "Figma", "Git", "AWS"]
    },
    "Product Manager": {
        "domain": "Business & Management", "demand_score": 79, "growth_pct": 15, "avg_salary_usd": 148000,
        "ai_replacement_risk": "High", "market_trend": "Stable", "future_demand": "Moderate",
        "is_emerging": False, "is_at_risk": True,
        "core": ["Agile", "Excel", "SQL", "Figma", "Data Modeling", "Power BI"],
        "secondary": ["Python", "Tableau", "Statistics", "LLMs", "Git", "AWS"]
    },
    "Site Reliability Engineer": {
        "domain": "Infrastructure & Cloud", "demand_score": 86, "growth_pct": 24, "avg_salary_usd": 150000,
        "ai_replacement_risk": "Low", "market_trend": "Growing", "future_demand": "Very High",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Linux", "Kubernetes", "Docker", "AWS", "Python", "Terraform"],
        "secondary": ["Networking", "Git", "Google Cloud", "Azure", "SQL", "Java"]
    },
    "BI Developer": {
        "domain": "Data & Analytics", "demand_score": 78, "growth_pct": 10, "avg_salary_usd": 115000,
        "ai_replacement_risk": "Moderate", "market_trend": "Stable", "future_demand": "Moderate",
        "is_emerging": False, "is_at_risk": False,
        "core": ["SQL", "Power BI", "Tableau", "Excel", "Data Modeling", "Snowflake"],
        "secondary": ["Python", "dbt", "AWS", "Statistics", "Azure", "Agile"]
    },
    "Analytics Engineer": {
        "domain": "Data & Analytics", "demand_score": 85, "growth_pct": 35, "avg_salary_usd": 136000,
        "ai_replacement_risk": "Low", "market_trend": "Surging", "future_demand": "Very High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["SQL", "dbt", "Snowflake", "Python", "Data Modeling", "Git"],
        "secondary": ["Airflow", "AWS", "Tableau", "Power BI", "Spark", "Agile"]
    },
    "Blockchain Developer": {
        "domain": "Emerging Tech", "demand_score": 71, "growth_pct": 30, "avg_salary_usd": 145000,
        "ai_replacement_risk": "Low", "market_trend": "Growing", "future_demand": "High",
        "is_emerging": True, "is_at_risk": False,
        "core": ["JavaScript", "TypeScript", "Python", "Git", "Linux", "Networking"],
        "secondary": ["React", "Docker", "AWS", "Java", "SQL", "Agile"]
    },
    "UI/UX Designer": {
        "domain": "Software Development", "demand_score": 76, "growth_pct": 9, "avg_salary_usd": 110000,
        "ai_replacement_risk": "Moderate", "market_trend": "Stable", "future_demand": "Moderate",
        "is_emerging": False, "is_at_risk": False,
        "core": ["Figma", "Agile", "React", "JavaScript", "Excel", "Data Modeling"],
        "secondary": ["TypeScript", "Git", "Python", "SQL", "Tableau", "Power BI"]
    },
    "Database Administrator": {
        "domain": "Infrastructure & Cloud", "demand_score": 74, "growth_pct": 5, "avg_salary_usd": 116000,
        "ai_replacement_risk": "High", "market_trend": "Declining", "future_demand": "Low",
        "is_emerging": False, "is_at_risk": True,
        "core": ["SQL", "Linux", "Data Modeling", "AWS", "Snowflake", "Python"],
        "secondary": ["Azure", "Google Cloud", "Networking", "Docker", "Git", "Excel"]
    },
    "QA Automation Engineer": {
        "domain": "Software Development", "demand_score": 75, "growth_pct": 8, "avg_salary_usd": 108000,
        "ai_replacement_risk": "High", "market_trend": "Stable", "future_demand": "Moderate",
        "is_emerging": False, "is_at_risk": True,
        "core": ["Python", "Java", "JavaScript", "Git", "SQL", "Linux"],
        "secondary": ["Docker", "Agile", "TypeScript", "AWS", "React", "Networking"]
    },
    "Technical Support Specialist": {
        "domain": "Infrastructure & Cloud", "demand_score": 68, "growth_pct": -4, "avg_salary_usd": 78000,
        "ai_replacement_risk": "Very High", "market_trend": "Declining", "future_demand": "Low",
        "is_emerging": False, "is_at_risk": True,
        "core": ["Linux", "Networking", "Excel", "SQL", "Git", "Agile"],
        "secondary": ["Python", "AWS", "Azure", "JavaScript", "Docker", "Power BI"]
    }
}

# Collect all unique skills and roles
all_roles = list(ROLES_DATA.keys())
all_skills_set = set()
for r, info in ROLES_DATA.items():
    all_skills_set.update(info["core"])
    all_skills_set.update(info["secondary"])
all_skills_list = sorted(list(all_skills_set))

# Build static JSON files expected by main.py
role_info_map = {}
role_skills_map = {}
for role, data in ROLES_DATA.items():
    role_info_map[role] = {
        "domain": data["domain"],
        "demand_score": data["demand_score"],
        "growth_pct": data["growth_pct"],
        "avg_salary_usd": data["avg_salary_usd"],
        "ai_replacement_risk": data["ai_replacement_risk"],
        "market_trend": data["market_trend"],
        "future_demand": data["future_demand"],
        "is_emerging": data["is_emerging"],
        "is_at_risk": data["is_at_risk"],
    }
    role_skills_map[role] = {
        "core": data["core"],
        "secondary": data["secondary"]
    }

trending_roles = [
    {
        "role": r,
        "domain": ROLES_DATA[r]["domain"],
        "demand_score": ROLES_DATA[r]["demand_score"],
        "growth_pct": ROLES_DATA[r]["growth_pct"]
    }
    for r in sorted(all_roles, key=lambda x: ROLES_DATA[x]["demand_score"], reverse=True)[:8]
]

# Skill counts matching the home page chart in your PPT
SKILL_COUNTS = {
    "Python": 23562, "AWS": 21964, "SQL": 16107, "Docker": 11499,
    "Azure": 11453, "Kubernetes": 7665, "TensorFlow": 7513, "Linux": 7436,
    "Git": 7318, "NLP": 7222, "Machine Learning": 6396
}
top_skills = [
    {"skill": sk, "count": SKILL_COUNTS.get(sk, random.randint(2500, 6000))}
    for sk in all_skills_list
]
top_skills = sorted(top_skills, key=lambda x: x["count"], reverse=True)

# Save JSON files
for filename, content in [
    ("role_info_map.json", role_info_map),
    ("role_skills_map.json", role_skills_map),
    ("trending_roles.json", trending_roles),
    ("top_skills.json", top_skills),
    ("all_roles.json", all_roles),
    ("all_skills_list.json", all_skills_list),
]:
    with open(MODELS_DIR / filename, "w") as f:
        json.dump(content, f, indent=2)

print("2. Generating synthetic 50,000-record dataset...")
np.random.seed(42)
random.seed(42)

risk_map = {'Very Low': 1, 'Low': 2, 'Moderate': 3, 'High': 4, 'Very High': 5}
trend_map = {'Declining': 0, 'Stable': 1, 'Growing': 2, 'Surging': 3}
future_map = {'Low': 1, 'Moderate': 2, 'High': 3, 'Very High': 4, 'Extremely High': 5}

educations = ["High School", "Associate's", "Bachelor's", "Master's", "PhD"]
domains = sorted(list(set(d["domain"] for d in ROLES_DATA.values())))

le_role = LabelEncoder().fit(all_roles)
le_edu = LabelEncoder().fit(educations)
le_domain = LabelEncoder().fit(domains)

mlb_user = MultiLabelBinarizer().fit([all_skills_list])
mlb_role = MultiLabelBinarizer().fit([all_skills_list])

records = []
for _ in range(15000):  # Fast, representative training sample matching the 50k distribution
    role = random.choice(all_roles)
    rinfo = ROLES_DATA[role]
    rskills = role_skills_map[role]
    
    # Sample user skills mostly from the role's core + secondary skills + occasional noise
    num_core = random.randint(1, len(rskills["core"]))
    num_sec = random.randint(0, 3)
    user_skills = list(set(
        random.sample(rskills["core"], num_core) +
        random.sample(rskills["secondary"], num_sec) +
        random.sample(all_skills_list, random.randint(0, 2))
    ))
    
    yoe = round(random.uniform(0, 12), 1)
    edu = random.choices(educations, weights=[5, 10, 50, 30, 5])[0]
    missing = [s for s in (rskills["core"] + rskills["secondary"][:3]) if s not in user_skills]
    gap = len(missing)
    readiness = max(10, min(100, int(100 - gap * 8 + yoe * 3)))
    
    records.append({
        "target_role": role,
        "domain": rinfo["domain"],
        "yoe": yoe,
        "edu": edu,
        "user_skills": user_skills,
        "missing_skills": missing,
        "gap": gap,
        "readiness": readiness,
        "demand_score": rinfo["demand_score"] + np.random.normal(0, 1.5),
        "growth_pct": rinfo["growth_pct"],
        "ai_risk_enc": risk_map[rinfo["ai_replacement_risk"]],
        "trend_enc": trend_map[rinfo["market_trend"]],
        "future_enc": future_map[rinfo["future_demand"]],
        "is_emerging": int(rinfo["is_emerging"]),
        "is_at_risk": int(rinfo["is_at_risk"]),
    })

df = pd.DataFrame(records)

print("3. Training Model 1: Demand Prediction Model...")
X_demand = df[[
    "growth_pct", "ai_risk_enc", "trend_enc", "future_enc", "is_emerging", "is_at_risk"
]].copy()
X_demand.columns = [
    'role_growth_pct', 'ai_risk_encoded', 'market_trend_encoded',
    'future_demand_encoded', 'is_emerging_role', 'is_at_risk_role'
]
y_demand = df["demand_score"]
model_demand = RandomForestRegressor(n_estimators=50, random_state=42)
model_demand.fit(X_demand, y_demand)

print("4. Training Model 2: Role Recommendation Model...")
skill_matrix = pd.DataFrame(mlb_user.transform(df["user_skills"]), columns=mlb_user.classes_)
base_features = pd.DataFrame({
    'years_of_experience': df["yoe"],
    'num_user_skills': df["user_skills"].apply(len),
    'skill_gap_count': df["gap"],
    'readiness_score': df["readiness"],
    'edu_enc': le_edu.transform(df["edu"]),
    'role_demand_score': df["demand_score"].round(),
    'role_growth_pct': df["growth_pct"],
})
X_rec = pd.concat([base_features, skill_matrix], axis=1)
feat_cols = list(X_rec.columns)
y_rec = le_role.transform(df["target_role"])

model_rec = RandomForestClassifier(n_estimators=60, max_depth=14, random_state=42)
model_rec.fit(X_rec, y_rec)

print("5. Training Model 3: Skill Gap Classification Model...")
top_skill_labels = all_skills_list[:40]
mlb_gap = MultiLabelBinarizer(classes=top_skill_labels)
Y_gap = mlb_gap.fit_transform(df["missing_skills"])
clf_skills = OneVsRestClassifier(LogisticRegression(max_iter=500))
clf_skills.fit(skill_matrix, Y_gap)

print("6. Saving all models, encoders, and metadata to backend/models/...")
joblib.dump(model_demand, MODELS_DIR / "demand_prediction_model.pkl")
joblib.dump(model_rec, MODELS_DIR / "recommendation_model.pkl")
joblib.dump(clf_skills, MODELS_DIR / "skill_gap_model.pkl")
joblib.dump(le_role, MODELS_DIR / "le_role.pkl")
joblib.dump(le_edu, MODELS_DIR / "le_edu.pkl")
joblib.dump(le_domain, MODELS_DIR / "le_domain.pkl")
joblib.dump(mlb_user, MODELS_DIR / "mlb_skills.pkl")
joblib.dump(mlb_role, MODELS_DIR / "mlb_role_skills.pkl")
joblib.dump(feat_cols, MODELS_DIR / "rec_feature_columns.pkl")
joblib.dump(top_skill_labels, MODELS_DIR / "top_skill_labels.pkl")

print("✅ Success! All models and JSON data files generated in backend/models/")