package com.aiinterview.app.ui.adapter

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.aiinterview.app.data.model.AnswerDto
import com.aiinterview.app.data.model.QuestionBreakdownDto
import com.aiinterview.app.databinding.ItemReportBreakdownBinding

data class BreakdownDisplayItem(
    val breakdown: QuestionBreakdownDto,
    val answer: AnswerDto?
)

class ReportBreakdownAdapter : RecyclerView.Adapter<ReportBreakdownAdapter.BreakdownViewHolder>() {

    private var items: List<BreakdownDisplayItem> = emptyList()

    fun submitList(newItems: List<BreakdownDisplayItem>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): BreakdownViewHolder {
        val binding = ItemReportBreakdownBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return BreakdownViewHolder(binding)
    }

    override fun onBindViewHolder(holder: BreakdownViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class BreakdownViewHolder(private val binding: ItemReportBreakdownBinding) :
        RecyclerView.ViewHolder(binding.root) {

        fun bind(item: BreakdownDisplayItem) {
            val b = item.breakdown
            val ans = item.answer
            val eval = ans?.evaluation

            binding.tvBreakPrompt.text = "Q${b.questionOrder}. ${b.prompt}"
            binding.tvBreakScore.text = if (b.score != null) "${b.score}/100" else "Skipped"

            binding.tvBreakAnswer.text = if (ans != null) {
                "Your Answer (${ans.inputMode}): ${ans.answerText}"
            } else {
                "No answer submitted for this question."
            }

            binding.tvBreakFeedback.text = b.feedback.ifBlank { "No feedback available." }

            val missing = eval?.missingKeywords.orEmpty()
            if (missing.isNotEmpty()) {
                binding.tvBreakMissingKeywords.visibility = View.VISIBLE
                binding.tvBreakMissingKeywords.text = "Missing Keywords: ${missing.joinToString(", ")}"
            } else {
                binding.tvBreakMissingKeywords.visibility = View.GONE
            }

            val improved = eval?.effectiveImprovedAnswer().orEmpty()
            if (improved.isNotBlank()) {
                binding.tvBreakImproved.visibility = View.VISIBLE
                binding.tvBreakImproved.text = "Sample Improved Answer: $improved"
            } else {
                binding.tvBreakImproved.visibility = View.GONE
            }
        }
    }
}
