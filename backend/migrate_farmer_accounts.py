"""
Database Migration: Normalize farmer mobile numbers, deduplicate accounts,
reassign foreign keys (crop_journeys, journey_tasks, farm_records),
and enforce UNIQUE constraint on farmers.mobile.
"""

import re
from sqlalchemy import text
from database import engine

def normalize_phone(p: str) -> str:
    cleaned = re.sub(r"[^\d]", "", str(p).strip())
    if cleaned.startswith("91") and len(cleaned) == 12:
        cleaned = cleaned[2:]
    elif cleaned.startswith("0") and len(cleaned) == 11:
        cleaned = cleaned[1:]
    if len(cleaned) == 10:
        return f"+91{cleaned}"
    return f"+91{cleaned}" if not str(p).startswith("+") else str(p)

def run_migration():
    with engine.begin() as conn:
        print("1. Adding preferred_language, avatar, and is_profile_complete columns...")
        conn.execute(text("""
            ALTER TABLE farmers ADD COLUMN IF NOT EXISTS preferred_language VARCHAR DEFAULT 'en';
            ALTER TABLE farmers ADD COLUMN IF NOT EXISTS avatar VARCHAR DEFAULT 'default';
            ALTER TABLE farmers ADD COLUMN IF NOT EXISTS is_profile_complete BOOLEAN DEFAULT TRUE;
        """))

        print("2. Fetching existing farmers...")
        rows = conn.execute(text("SELECT id, farmer_name, mobile, location, area, crop, district FROM farmers ORDER BY id")).fetchall()

        by_norm = {}
        for r in rows:
            norm = normalize_phone(r[2])
            by_norm.setdefault(norm, []).append(r)

        # For each group, choose primary record and merge duplicates
        for norm, flist in by_norm.items():
            if len(flist) == 1:
                fid = flist[0][0]
                conn.execute(text("UPDATE farmers SET mobile = :m WHERE id = :id"), {"m": norm, "id": fid})
                continue

            print(f"\nProcessing duplicates for {norm} ({len(flist)} accounts)...")
            # Score each candidate: prefer sensible name, existing crop, valid district, higher ID
            def score(cand):
                s = 0
                name = (cand[1] or "").strip().lower()
                # penalize obviously gibberish test names
                if any(x in name for x in ["dfgh", "artyu", "8404", "nvcc", "vhvh", "fdgh", "hhh", "cchg", "d d"]):
                    s -= 50
                if cand[5]:  # has crop
                    s += 20
                if cand[6]:  # has district
                    s += 10
                # count journeys
                jcount = conn.execute(text("SELECT COUNT(*) FROM crop_journeys WHERE farmer_id = :fid"), {"fid": cand[0]}).scalar()
                s += jcount * 30
                # count tasks
                tcount = conn.execute(text("SELECT COUNT(*) FROM journey_tasks WHERE farmer_id = :fid"), {"fid": cand[0]}).scalar()
                s += tcount * 2
                return (s, cand[0])

            sorted_candidates = sorted(flist, key=score, reverse=True)
            primary = sorted_candidates[0]
            primary_id = primary[0]
            duplicate_ids = [c[0] for c in sorted_candidates[1:]]

            print(f"  Keeping primary ID {primary_id} ('{primary[1]}'), merging duplicates {duplicate_ids}")

            # Reassign all foreign keys to primary_id
            for dup_id in duplicate_ids:
                conn.execute(text("UPDATE crop_journeys SET farmer_id = :pid WHERE farmer_id = :did"), {"pid": primary_id, "did": dup_id})
                conn.execute(text("UPDATE journey_tasks SET farmer_id = :pid WHERE farmer_id = :did"), {"pid": primary_id, "did": dup_id})
                conn.execute(text("UPDATE farm_records SET farmer_id = :pid WHERE farmer_id = :did"), {"pid": primary_id, "did": dup_id})
                conn.execute(text("DELETE FROM farmers WHERE id = :did"), {"did": dup_id})

            # Update primary farmer's mobile to normalized format
            conn.execute(text("UPDATE farmers SET mobile = :m WHERE id = :id"), {"m": norm, "id": primary_id})

        print("\n3. Enforcing UNIQUE constraint on farmers.mobile...")
        conn.execute(text("""
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'uq_farmers_mobile'
                ) THEN
                    ALTER TABLE farmers ADD CONSTRAINT uq_farmers_mobile UNIQUE (mobile);
                END IF;
            END $$;
        """))

        print("Migration completed successfully!")

if __name__ == "__main__":
    run_migration()
