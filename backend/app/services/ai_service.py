import logging
import unicodedata
from difflib import SequenceMatcher
from typing import Optional, List

from app.services.llm import generate_json, chat_completion

logger = logging.getLogger(__name__)

_SYSTEM_TEACHER = "Sei un insegnante di lingue esperto. Genera esercizi educativi e interessanti. Rispondi SEMPRE e SOLO con JSON valido, senza testo aggiuntivo."
_SYSTEM_EVALUATOR = "Sei un insegnante di lingue paziente e incoraggiante. Valuta le risposte in modo accurato. Se la risposta non è corretta o è troppo diversa, segna is_correct come false. Rispondi SOLO con JSON valido."


def _normalize(s: str) -> str:
    s = s.lower().strip()
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = "".join(c for c in s if c.isalnum() or c.isspace())
    return " ".join(s.split())


_DIFFICULTY_DESC = {
    1: "principiante (parole e frasi semplici)",
    2: "intermedio (frasi più complesse)",
    3: "avanzato (espressioni idiomatiche e grammatica avanzata)",
}


class AIService:
    def generate_exercise(
        self,
        exercise_type: str,
        native_language: str,
        target_language: str,
        difficulty: int = 1,
        topic: Optional[str] = None,
    ) -> dict:
        diff = _DIFFICULTY_DESC.get(difficulty, _DIFFICULTY_DESC[1])
        topic_str = f"L'argomento deve essere: {topic}." if topic else ""

        prompts = {
            "translation": f"""Genera un esercizio di TRADUZIONE per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

Rispondi SOLO con un JSON valido nel seguente formato:
{{
    "type": "translation",
    "question": "Traduci: [frase in {native_language}]",
    "correct_answer": "[traduzione corretta in {target_language}]",
    "hint": "[suggerimento opzionale]"
}}""",
            "translation_reverse": f"""Genera un esercizio di TRADUZIONE INVERSA per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

Rispondi SOLO con un JSON valido nel seguente formato:
{{
    "type": "translation_reverse",
    "question": "Traduci in {native_language}: [frase in {target_language}]",
    "correct_answer": "[traduzione corretta in {native_language}]",
    "hint": "[suggerimento opzionale]"
}}""",
            "fill_blank": f"""Genera un esercizio di COMPLETAMENTO FRASE per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

Rispondi SOLO con un JSON valido nel seguente formato:
{{
    "type": "fill_blank",
    "question": "Completa: [frase in {target_language} con _____ al posto della parola mancante]",
    "correct_answer": "[parola mancante]",
    "hint": "[traduzione della frase completa in {native_language}]"
}}""",
            "multiple_choice": f"""Genera un esercizio a SCELTA MULTIPLA per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

Rispondi SOLO con un JSON valido nel seguente formato:
{{
    "type": "multiple_choice",
    "question": "Qual è la traduzione corretta di '[parola/frase in {native_language}]'?",
    "options": ["[opzione corretta in {target_language}]", "[opzione sbagliata 1]", "[opzione sbagliata 2]", "[opzione sbagliata 3]"],
    "correct_answer": "[opzione corretta - deve essere identica a una delle options]",
    "hint": "[suggerimento opzionale]"
}}""",
            "matching": f"""Genera un esercizio di ABBINAMENTO per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

Genera 4 coppie di parole da abbinare.

Rispondi SOLO con un JSON valido nel seguente formato:
{{
    "type": "matching",
    "question": "Abbina le parole in {native_language} con la traduzione in {target_language}",
    "pairs": [
        {{"left": "[parola 1 in {native_language}]", "right": "[traduzione 1 in {target_language}]"}},
        {{"left": "[parola 2 in {native_language}]", "right": "[traduzione 2 in {target_language}]"}},
        {{"left": "[parola 3 in {native_language}]", "right": "[traduzione 3 in {target_language}]"}},
        {{"left": "[parola 4 in {native_language}]", "right": "[traduzione 4 in {target_language}]"}}
    ],
    "correct_answer": "matching_pairs",
    "hint": "[suggerimento opzionale]"
}}""",
            "comprehension": f"""Genera un esercizio di COMPRENSIONE DEL TESTO per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

Crea un breve testo (3-5 frasi) in {target_language} e una domanda di comprensione con risposta a scelta multipla.

Rispondi SOLO con un JSON valido nel seguente formato:
{{
    "type": "comprehension",
    "context": "[breve testo in {target_language}]",
    "question": "[domanda di comprensione in {native_language}]",
    "options": ["[opzione A]", "[opzione B]", "[opzione C]", "[opzione D]"],
    "correct_answer": "[risposta corretta - deve essere identica a una delle options]",
    "hint": "[traduzione o spiegazione opzionale]"
}}""",
            "sentence_order": f"""Genera un esercizio di RIORDINO FRASE per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

Rispondi SOLO con un JSON valido nel seguente formato:
{{
    "type": "sentence_order",
    "question": "Riordina le parole per formare una frase corretta in {target_language}",
    "words": ["[parola1]", "[parola2]", "[parola3]", "[parola4]", "[parola5]"],
    "correct_answer": "[frase corretta con parole in ordine giusto]",
    "hint": "[traduzione della frase in {native_language}]"
}}""",
        }

        prompt = prompts.get(exercise_type, prompts["translation"])
        try:
            result = generate_json(
                [
                    {"role": "system", "content": _SYSTEM_TEACHER},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.8,
            )
            if result.get("type") == "matching" and "pairs" in result:
                result["options"] = result["pairs"]
            return result
        except Exception:
            return {
                "type": exercise_type,
                "question": "Traduci: Ciao",
                "correct_answer": "Hello",
                "hint": "Un saluto comune",
            }

    def evaluate_answer(
        self,
        question: str,
        user_answer: str,
        correct_answer: str,
        exercise_type: str,
        native_language: str,
        target_language: str,
    ) -> dict:
        if exercise_type == "matching" and user_answer == "completed":
            return {
                "is_correct": True,
                "explanation": "Perfetto! Hai abbinato tutte le coppie correttamente! 🎉",
                "suggestion": "",
            }

        if not user_answer or len(user_answer.strip()) < 1:
            return {
                "is_correct": False,
                "explanation": "Non hai inserito una risposta.",
                "suggestion": f"La risposta corretta era: {correct_answer}",
            }

        user_clean = _normalize(user_answer)
        correct_clean = _normalize(correct_answer)

        logger.debug("evaluate_answer | user='%s' correct='%s'", user_clean, correct_clean)

        if user_clean == correct_clean:
            return {
                "is_correct": True,
                "explanation": "Corretto! Ottimo lavoro! 🎉",
                "suggestion": "",
            }

        prompt = f"""Valuta la risposta dell'utente a questo esercizio di lingua.

Tipo esercizio: {exercise_type}
Lingua da imparare: {target_language}
Lingua madre: {native_language}
Domanda: {question}
Risposta corretta attesa: {correct_answer}
Risposta dell'utente: {user_answer}

REGOLE DI VALUTAZIONE:
- La risposta deve essere sostanzialmente corretta nella lingua target
- Piccoli errori di battitura (1-2 lettere) sono accettabili
- Sinonimi esatti sono accettabili
- Usare lettere senza accenti è accettabile
- Risposte parziali o incomplete sono SBAGLIATE
- Risposte nella lingua sbagliata sono SBAGLIATE

Rispondi SOLO con questo JSON esatto (usa true o false in minuscolo, NON stringhe):
{{"is_correct": false, "explanation": "spiegazione + risposta corretta", "suggestion": "suggerimento"}}"""

        try:
            result = generate_json(
                [
                    {"role": "system", "content": _SYSTEM_EVALUATOR},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.1,
            )
            is_correct = result.get("is_correct", False)
            if isinstance(is_correct, str):
                is_correct = is_correct.lower() == "true"
            return {
                "is_correct": bool(is_correct),
                "explanation": result.get("explanation", ""),
                "suggestion": result.get("suggestion", ""),
            }
        except Exception as e:
            logger.warning("evaluate_answer AI fallback | %s", e)
            similarity = SequenceMatcher(None, user_clean, correct_clean).ratio()
            if similarity >= 0.90:
                return {
                    "is_correct": True,
                    "explanation": "Corretto! (con piccole differenze di battitura)",
                    "suggestion": "",
                }
            return {
                "is_correct": False,
                "explanation": f"La risposta corretta era: {correct_answer}",
                "suggestion": "Riprova con più attenzione",
            }

    def generate_lesson_exercises(
        self,
        native_language: str,
        target_language: str,
        category: str,
        difficulty: int = 1,
        count: int = 5,
    ) -> List[dict]:
        types = ["translation", "translation_reverse", "fill_blank", "multiple_choice", "comprehension"]
        exercises = []
        for i in range(count):
            try:
                exercises.append(self.generate_exercise(
                    exercise_type=types[i % len(types)],
                    native_language=native_language,
                    target_language=target_language,
                    difficulty=difficulty,
                    topic=category,
                ))
            except Exception:
                continue
        return exercises

    def generate_theory_lesson(
        self, topic: str, native_language: str, target_language: str, level: int = 1,
        feedback: Optional[str] = None,
    ) -> dict:
        level_desc = {
            1: "base, per principianti assoluti",
            2: "intermedio, con più dettagli",
            3: "avanzato, con sfumature e eccezioni",
        }

        feedback_instruction = ""
        if feedback:
            feedback_instruction = f"\n\nRICHIESTA SPECIALE DELLO STUDENTE: {feedback}\nTieni conto di questa richiesta nella nuova versione della lezione."

        prompt = f"""Sei un insegnante esperto di {target_language}. Crea una lezione teorica completa sull'argomento "{topic}" per studenti che parlano {native_language}.

Livello: {level_desc.get(level, level_desc[1])}

La lezione deve:
1. Spiegare il concetto in modo chiaro e semplice in {native_language}
2. Fornire le regole grammaticali con esempi in {target_language}
3. Includere tabelle se utili (es. coniugazioni, declinazioni)
4. Dare almeno 5 esempi pratici con traduzione
{feedback_instruction}

Rispondi con un JSON valido:
{{
    "title": "[Titolo della lezione in {native_language}]",
    "introduction": "[Breve introduzione al concetto, 2-3 frasi]",
    "content": "[Spiegazione dettagliata con regole. Usa markdown per formattazione: ## per titoli, **grassetto** per parole importanti, - per liste, | per tabelle]",
    "examples": [
        {{"target": "[frase in {target_language}]", "native": "[traduzione in {native_language}]", "notes": "[note grammaticali opzionali]"}},
        {{"target": "[frase 2]", "native": "[traduzione 2]", "notes": "[note]"}},
        {{"target": "[frase 3]", "native": "[traduzione 3]", "notes": "[note]"}},
        {{"target": "[frase 4]", "native": "[traduzione 4]", "notes": "[note]"}},
        {{"target": "[frase 5]", "native": "[traduzione 5]", "notes": "[note]"}}
    ],
    "tips": "[Consigli pratici per ricordare meglio, 2-3 punti]",
    "common_mistakes": "[Errori comuni da evitare]"
}}"""

        try:
            return generate_json(
                [
                    {
                        "role": "system",
                        "content": f"Sei un insegnante madrelingua di {target_language} con anni di esperienza nell'insegnamento a studenti stranieri. Crei lezioni chiare, pratiche e memorabili. Rispondi SOLO con JSON valido.",
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.7,
            )
        except Exception as e:
            raise Exception(f"Errore nella generazione della lezione: {str(e)}")

    def chat_with_teacher(
        self,
        messages: List[dict],
        target_language: str,
        native_language: str,
    ) -> str:
        system_prompt = f"""Sei un professore di {target_language} amichevole e paziente. Lo studente parla {native_language}.

COME COMPORTARTI:
- Parla in {target_language} per far praticare lo studente
- Se lo studente fa errori, correggili gentilmente in {native_language} e poi continua in {target_language}
- Se lo studente chiede "come si dice X?" o non capisce, traduci in {native_language} e poi continua in {target_language}
- Proponi argomenti di conversazione interessanti
- Se ti chiedono cose illegali, rifiuta gentilmente e cambia argomento"""

        api_messages = [{"role": "system", "content": system_prompt}]
        for msg in messages:
            api_messages.append({"role": msg["role"], "content": msg["content"]})

        try:
            return chat_completion(api_messages, temperature=0.7)
        except Exception as e:
            raise Exception(f"Errore nella chat con il professore: {str(e)}")

    def generate_exercises_batch(
        self,
        native_language: str,
        target_language: str,
        difficulty: int = 1,
        topic: Optional[str] = None,
        count: int = 5,
        exercise_types: Optional[List[str]] = None,
        exclude_questions: Optional[List[str]] = None,
    ) -> List[dict]:
        if exercise_types is None:
            exercise_types = ["translation", "multiple_choice", "fill_blank", "translation_reverse", "comprehension"]

        diff = _DIFFICULTY_DESC.get(difficulty, _DIFFICULTY_DESC[1])
        topic_str = f"Argomento: {topic}." if topic else ""
        types_for_exercises = [exercise_types[i % len(exercise_types)] for i in range(count)]

        exercises_instructions = []
        for i, ex_type in enumerate(types_for_exercises, 1):
            if ex_type == "translation":
                exercises_instructions.append(
                    f'{i}. TRADUZIONE: {{"type": "translation", "question": "Traduci: [frase in {native_language}]", "correct_answer": "[traduzione in {target_language}]", "hint": "[suggerimento]"}}'
                )
            elif ex_type == "translation_reverse":
                exercises_instructions.append(
                    f'{i}. TRADUZIONE INVERSA: {{"type": "translation_reverse", "question": "Traduci in {native_language}: [frase in {target_language}]", "correct_answer": "[traduzione in {native_language}]", "hint": "[suggerimento]"}}'
                )
            elif ex_type == "fill_blank":
                exercises_instructions.append(
                    f'{i}. COMPLETAMENTO: {{"type": "fill_blank", "question": "Completa: [frase con _____]", "correct_answer": "[parola mancante]", "hint": "[traduzione completa]"}}'
                )
            elif ex_type == "multiple_choice":
                exercises_instructions.append(
                    f'{i}. SCELTA MULTIPLA: {{"type": "multiple_choice", "question": "[domanda]", "options": ["[opzione1]", "[opzione2]", "[opzione3]", "[opzione4]"], "correct_answer": "[risposta corretta]", "hint": "[suggerimento]"}}'
                )
            elif ex_type == "comprehension":
                exercises_instructions.append(
                    f'{i}. COMPRENSIONE: {{"type": "comprehension", "context": "[testo breve in {target_language}]", "question": "[domanda in {native_language}]", "options": ["[A]", "[B]", "[C]", "[D]"], "correct_answer": "[risposta]", "hint": "[spiegazione]"}}'
                )
            elif ex_type == "matching":
                exercises_instructions.append(
                    f'{i}. ABBINAMENTO: {{"type": "matching", "question": "Abbina le parole in {native_language} con la traduzione in {target_language}", "pairs": [{{"left": "[p1]", "right": "[t1]"}}, {{"left": "[p2]", "right": "[t2]"}}, {{"left": "[p3]", "right": "[t3]"}}, {{"left": "[p4]", "right": "[t4]"}}], "correct_answer": "matching_pairs", "hint": "[suggerimento]"}}'
                )
            elif ex_type == "sentence_order":
                exercises_instructions.append(
                    f'{i}. RIORDINA FRASE: {{"type": "sentence_order", "question": "Riordina le parole per formare una frase corretta in {target_language}", "words": ["[p1]", "[p2]", "[p3]", "[p4]", "[p5]"], "correct_answer": "[frase corretta]", "hint": "[traduzione in {native_language}]"}}'
                )

        exclude_instruction = ""
        if exclude_questions:
            recent = exclude_questions[-20:]
            exclude_list = "\n".join(f"- {q}" for q in recent)
            exclude_instruction = f"\n\nATTENZIONE: Le seguenti frasi sono già state usate. NON usarle di nuovo:\n{exclude_list}\n"

        prompt = f"""Genera {count} esercizi UNICI per imparare {target_language} da {native_language}.
Livello: {diff}
{topic_str}

REGOLA FONDAMENTALE: Ogni esercizio deve usare frasi, parole e concetti COMPLETAMENTE DIVERSI dagli altri.
NON ripetere MAI la stessa frase, la stessa parola chiave, o lo stesso concetto in esercizi diversi.
Varia il vocabolario il più possibile.{exclude_instruction}

Genera esattamente questi {count} esercizi in ordine:
{chr(10).join(exercises_instructions)}

Rispondi SOLO con un JSON array valido contenente {count} oggetti, uno per esercizio:
[
  {{ ... esercizio 1 ... }},
  {{ ... esercizio 2 ... }},
  ...
]"""

        try:
            exercises = generate_json(
                [
                    {
                        "role": "system",
                        "content": "Sei un insegnante di lingue esperto. Genera esercizi educativi, interessanti e TUTTI DIVERSI tra loro. Non ripetere mai le stesse frasi o parole chiave. Rispondi SOLO con JSON valido.",
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.9,
            )

            if not isinstance(exercises, list):
                raise ValueError("La risposta non è un array JSON")

            for ex in exercises:
                if ex.get("type") == "matching" and "pairs" in ex:
                    ex["options"] = ex["pairs"]

            return exercises
        except Exception:
            return self.generate_lesson_exercises(
                native_language=native_language,
                target_language=target_language,
                category=topic or "",
                difficulty=difficulty,
                count=count,
            )


ai_service = AIService()
