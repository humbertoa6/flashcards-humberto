class CreateFlashcardReviews < ActiveRecord::Migration[8.0]
  def change
    create_table :flashcard_reviews do |t|
      t.references :study_session, null: false, foreign_key: true
      t.references :word_part, null: false, foreign_key: true
      t.string :status
      t.datetime :reviewed_at

      t.timestamps
    end
  end
end
