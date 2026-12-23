# O Better Auth 1.7 confere o próprio schema ao iniciar e recusa qualquer login
# enquanto faltar `invitation.createdAt`. As tabelas `auth.*` nascem pelo Drizzle
# (apps/admin/src/lib/db/schema/auth.ts), por isso o IF EXISTS: no CI elas não
# existem.
class AddCreatedAtToAuthInvitation < ActiveRecord::Migration[8.0]
  def up
    execute "ALTER TABLE IF EXISTS auth.invitation ADD COLUMN IF NOT EXISTS created_at timestamp NOT NULL DEFAULT NOW()"
  end

  def down
    execute "ALTER TABLE IF EXISTS auth.invitation DROP COLUMN IF EXISTS created_at"
  end
end
