# リスト（列）。主食・主菜・副菜・汁物など
class List < ApplicationRecord
  # 選べる色（要件定義書 7.2）。色の名前と色のコードは、画面の側で持つ
  COLORS = %w[yellow red green blue purple linen silver].freeze

  # 中のレシピ。リストを消すと、レシピもいっしょに消える（F-04）
  has_many :recipes, -> { order(:position, :id) }, dependent: :destroy

  # 前後の空白は取りのぞく
  normalizes :name, with: ->(name) { name.strip }

  validates :name, presence: true, length: { maximum: 20 }
  validates :color, inclusion: { in: COLORS }
  validates :position, numericality: { only_integer: true, greater_than_or_equal_to: 0 }

  # 左から順に並べる
  scope :ordered, -> { order(:position, :id) }

  # 新しいリストは、いちばん右に入れる（F-02）
  before_validation :put_at_right, on: :create

  private

  def put_at_right
    return if position.present?

    last = List.maximum(:position)
    self.position = last.nil? ? 0 : last + 1
  end
end
