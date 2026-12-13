# 材料の1行（食材・分量・単位）
class Ingredient < ApplicationRecord
  belongs_to :recipe

  validates :name, presence: true, length: { maximum: 30 }
  validates :amount, length: { maximum: 10 }
  validates :unit, length: { maximum: 10 }

  # 分量の全角の数字・「／」・「．」を半角にそろえる（6.1。画面でも変えるが、裏側でも守る）
  before_validation :normalize_amount

  private

  def normalize_amount
    self.amount = amount.to_s.strip.tr("０-９／．", "0-9/.")
    self.unit = unit.to_s.strip
    self.name = name.to_s.strip
  end
end
