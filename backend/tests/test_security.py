"""Test focalizzati sui bug di sicurezza critici (B1, B2, B3, B4)."""
import json


# ===== B1: correct_answer assente dal payload di generazione =====

def test_generate_does_not_expose_correct_answer(client, auth_headers_with_languages):
    r = client.post("/api/exercises/generate", json={
        "exercise_type": "translation",
        "difficulty": 1,
    }, headers=auth_headers_with_languages)
    assert r.status_code == 200
    data = r.json()
    assert "correct_answer" not in data, "correct_answer non deve essere nel payload di generazione"
    assert "exercise_id" in data


def test_generate_batch_does_not_expose_correct_answer(client, auth_headers_with_languages):
    r = client.post("/api/exercises/generate-batch", json={
        "count": 1,
    }, headers=auth_headers_with_languages)
    assert r.status_code == 200
    for ex in r.json():
        assert "correct_answer" not in ex, "correct_answer non deve essere nel batch"
        assert "exercise_id" in ex


# ===== B2: submit richiede exercise_id, non correct_answer dal client =====

def test_submit_requires_exercise_id(client, auth_headers_with_languages):
    """Submit senza exercise_id valido → 404 o 422."""
    r = client.post("/api/exercises/submit", json={
        "exercise_id": 99999,
        "user_answer": "Hello",
    }, headers=auth_headers_with_languages)
    assert r.status_code in (404, 422)


def test_submit_xp_only_once(client, auth_headers_with_languages):
    """Lo stesso esercizio non assegna XP due volte (anti-replay)."""
    # Genera un esercizio
    gen = client.post("/api/exercises/generate-batch", json={"count": 1},
                      headers=auth_headers_with_languages)
    exercise_id = gen.json()[0]["exercise_id"]

    # Prima risposta corretta
    r1 = client.post("/api/exercises/submit", json={
        "exercise_id": exercise_id,
        "user_answer": "Hello",
    }, headers=auth_headers_with_languages)
    xp1 = r1.json().get("xp_earned", 0)

    # Seconda risposta (replay)
    r2 = client.post("/api/exercises/submit", json={
        "exercise_id": exercise_id,
        "user_answer": "Hello",
    }, headers=auth_headers_with_languages)
    xp2 = r2.json().get("xp_earned", 0)

    assert xp1 > 0, "Prima risposta corretta deve dare XP"
    assert xp2 == 0, "Secondo submit sullo stesso esercizio non deve dare XP (anti-replay)"


# ===== B3: endpoint /config non deve esporre mutazioni =====

def test_config_post_language_not_allowed(client):
    """POST su /api/config/languages non deve esistere (rimosso): 404 o 405."""
    r = client.post("/api/config/languages", json={
        "code": "zz", "name": "Test", "native_name": "Test", "is_active": True
    })
    assert r.status_code in (404, 405), \
        f"POST /api/config/languages non deve essere accessibile, got {r.status_code}"


def test_config_delete_category_not_allowed(client):
    """DELETE su /api/config/categories non deve esistere (rimosso): 404 o 405."""
    r = client.delete("/api/config/categories/1")
    assert r.status_code in (404, 405)


def test_config_seed_not_allowed(client):
    """POST su /api/config/seed non deve esistere (rimosso): 404 o 405."""
    r = client.post("/api/config/seed")
    assert r.status_code in (404, 405)


# ===== B13: score nel body, validato =====

def test_complete_lesson_score_out_of_range(client, auth_headers_with_languages):
    """Score > 100 deve essere rifiutato."""
    r = client.post("/api/exercises/complete-lesson/1", json={"score": 999},
                    headers=auth_headers_with_languages)
    assert r.status_code == 422
