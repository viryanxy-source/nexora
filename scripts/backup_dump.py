#!/usr/bin/env python3
"""Backup logico do banco do Nexora via Management API do Supabase.

Por que nao usar pg_dump: o pooler deste projeto nao resolve o tenant pela
conversao usual (postgres.<ref>) e o host direto so responde em IPv6.
A Management API resolve, e o schema ja esta versionado no repo (supabase.sql).

Env: SUPABASE_PAT (PAT da Management API), SUPABASE_PROJECT_REF.
"""
import json, os, sys, urllib.request, urllib.error

PAT = os.environ.get("SUPABASE_PAT", "").strip()
REF = os.environ.get("SUPABASE_PROJECT_REF", "").strip()
TABELAS = ["favoritos", "perfis", "progresso", "historico_leitura", "personagens"]

if not PAT or not REF:
    sys.exit("SUPABASE_PAT e SUPABASE_PROJECT_REF sao obrigatorios")


def query(sql):
    req = urllib.request.Request(
        "https://api.supabase.com/v1/projects/%s/database/query" % REF,
        data=json.dumps({"query": sql}).encode(), method="POST")
    req.add_header("Authorization", "Bearer " + PAT)
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return json.loads(resp.read().decode())
    except urllib.error.HTTPError as e:
        sys.exit("Erro na Management API: %s %s" % (e.code, e.read().decode("utf-8", "replace")[:300]))
    except Exception as e:
        sys.exit("Falha de rede: %s" % e)


def lit(v):
    if v is None:
        return "null"
    if isinstance(v, bool):
        return "true" if v else "false"
    if isinstance(v, (int, float)):
        return str(v)
    if isinstance(v, dict):
        return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    return "'" + str(v).replace("'", "''") + "'"


def main():
    out = []
    for tabela in TABELAS:
        rows = query('select * from public."%s"' % tabela)
        out.append("-- ===== public.%s (%d linhas) =====" % (tabela, len(rows)))
        if rows:
            cols = list(rows[0].keys())
            out.append("insert into public.%s (%s) values" % (tabela, ", ".join(cols)))
            partes = ["  (" + ", ".join(lit(row[c]) for c in cols) + ")" for row in rows]
            out.append(",\n".join(partes) + ";")
        out.append("")
    total = 0
    try:
        contas = query("select email, email_confirmed_at, created_at from auth.users order by created_at")
        out.append("-- ===== auth.users (sem hash de senha) =====")
        for c in contas:
            total += 1
            out.append("-- %s | confirmado: %s | criado: %s" % (
                c.get("email"), c.get("email_confirmed_at"), c.get("created_at")))
    except Exception as e:
        out.append("-- (nao foi possivel ler auth.users: %s)" % e)
    sys.stdout.write("\n".join(out) + "\n")
    print("Backup gerado: %d tabelas, %d contas" % (len(TABELAS), total), file=sys.stderr)


if __name__ == "__main__":
    main()
