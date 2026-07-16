TOPOLOGY = {
    "nodes": [
        {"id": "Internet", "type": "External", "criticality": 0, "is_internet_facing": True, "contains_pii": False},
        {"id": "Public_Gateway", "type": "Firewall", "criticality": 50, "is_internet_facing": True, "contains_pii": False},
        {"id": "CBSE_Exam_Portal", "type": "Web App", "criticality": 85, "is_internet_facing": True, "contains_pii": True},
        {"id": "Core_Subnet_Router", "type": "Router", "criticality": 90, "is_internet_facing": False, "contains_pii": False},
        {"id": "Citizen_Identity_Service", "type": "Microservice", "criticality": 95, "is_internet_facing": False, "contains_pii": True},
        {"id": "PostgreSQL_DB", "type": "Database", "criticality": 100, "is_internet_facing": False, "contains_pii": True}
    ],
    "edges": [
        {"source": "Internet", "target": "Public_Gateway"},
        {"source": "Public_Gateway", "target": "CBSE_Exam_Portal"},
        {"source": "Public_Gateway", "target": "Core_Subnet_Router"},
        {"source": "CBSE_Exam_Portal", "target": "PostgreSQL_DB"},
        {"source": "Core_Subnet_Router", "target": "Citizen_Identity_Service"},
        {"source": "Citizen_Identity_Service", "target": "PostgreSQL_DB"}
    ]
}

KEV_FEED = [
    {
        "cve_id": "CVE-2024-3400",
        "description": "Unauthenticated Remote Code Execution (RCE) in Public Gateway VPN feature.",
        "severity": "CRITICAL",
        "cvss_score": 10.0,
        "affected_node": "Public_Gateway",
        "cert_in_status": "KEV",
        "patch_window": "12-hours"
    },
    {
        "cve_id": "CVE-2023-44487",
        "description": "HTTP/2 Rapid Reset vulnerability allowing DoS.",
        "severity": "HIGH",
        "cvss_score": 7.5,
        "affected_node": "CBSE_Exam_Portal",
        "cert_in_status": "Standard",
        "patch_window": "72-hours"
    },
    {
        "cve_id": "CVE-2022-24300",
        "description": "PostgreSQL privilege escalation vulnerability.",
        "severity": "CRITICAL",
        "cvss_score": 9.5,
        "affected_node": "PostgreSQL_DB",
        "cert_in_status": "KEV",
        "patch_window": "12-hours"
    },
    {
        "cve_id": "CVE-2023-55555",
        "description": "Authentication bypass in Citizen Identity Service.",
        "severity": "HIGH",
        "cvss_score": 8.0,
        "affected_node": "Citizen_Identity_Service",
        "cert_in_status": "Standard",
        "patch_window": "48-hours"
    }
]
