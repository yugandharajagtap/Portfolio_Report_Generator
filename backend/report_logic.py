import mysql.connector

def generate_report(client_id, quarter):
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="",  # your MySQL root password
        database="portfolio_db"
    )
    cursor = conn.cursor(dictionary=True)

    cursor.execute("SELECT name FROM clients WHERE id = %s", (client_id,))
    client_row = cursor.fetchone()
    if not client_row:
        return {
            "client_name": "Unknown",
            "total_investment": 0,
            "total_gain": 0,
            "roi": 0.0
        }

    cursor.execute("SELECT investment, gain FROM investments WHERE client_id = %s AND quarter = %s", (client_id, quarter))
    data_row = cursor.fetchone()

    if not data_row:
        return {
            "client_name": client_row["name"],
            "total_investment": 0,
            "total_gain": 0,
            "roi": 0.0
        }

    inv = data_row["investment"]
    gain = data_row["gain"]
    roi = (gain / inv) * 100

    return {
        "client_name": client_row["name"],
        "total_investment": inv,
        "total_gain": gain,
        "roi": roi
    }
