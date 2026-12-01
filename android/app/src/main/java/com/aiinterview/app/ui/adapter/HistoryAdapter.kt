package com.aiinterview.app.ui.adapter

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.aiinterview.app.R
import com.aiinterview.app.data.model.InterviewDto
import com.aiinterview.app.databinding.ItemHistoryRowBinding
import com.aiinterview.app.util.DifficultyMapper

class HistoryAdapter(
    private val onInterviewClick: (InterviewDto) -> Unit
) : RecyclerView.Adapter<HistoryAdapter.HistoryViewHolder>() {

    private var items: List<InterviewDto> = emptyList()

    fun submitList(newItems: List<InterviewDto>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): HistoryViewHolder {
        val binding = ItemHistoryRowBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return HistoryViewHolder(binding)
    }

    override fun onBindViewHolder(holder: HistoryViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class HistoryViewHolder(private val binding: ItemHistoryRowBinding) :
        RecyclerView.ViewHolder(binding.root) {

        fun bind(item: InterviewDto) {
            val ctx = binding.root.context
            binding.tvHistRole.text = item.jobRoleTitle
            val diffLabel = DifficultyMapper.toDisplayLabel(item.difficulty)
            val dateShort = item.createdAt?.take(10) ?: ""
            binding.tvHistMeta.text = "$diffLabel • ${item.mode.uppercase()} • ${item.totalQuestions} Qs • $dateShort"

            if (item.status == "completed" && item.overallScore != null) {
                binding.tvHistScoreBadge.text = "${item.overallScore}/100"
                val colorRes = when {
                    item.overallScore >= 80 -> R.color.success
                    item.overallScore >= 60 -> R.color.primary
                    else -> R.color.warning
                }
                binding.tvHistScoreBadge.setTextColor(ContextCompat.getColor(ctx, colorRes))
                binding.tvHistActionHint.text = "View Report →"
            } else {
                binding.tvHistScoreBadge.text = "In Progress"
                binding.tvHistScoreBadge.setTextColor(ContextCompat.getColor(ctx, R.color.warning))
                binding.tvHistActionHint.text = "Resume →"
            }

            binding.root.setOnClickListener { onInterviewClick(item) }
        }
    }
}
